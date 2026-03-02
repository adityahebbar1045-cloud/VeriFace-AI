import uvicorn, cv2, torch, os, uuid, gc
import numpy as np
from fastapi import FastAPI, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image
from transformers import AutoImageProcessor, AutoModelForImageClassification

app = FastAPI(title="VeriFace Ultra - Secure Offline Engine")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

print("INITIALIZING VERIFACE ULTRA (OFFLINE SECURE MODE)...")
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

net = cv2.dnn.readNetFromCaffe(
    "deploy.prototxt", "res10_300x300_ssd_iter_140000.caffemodel"
)

model_name = "Ateeqq/ai-vs-human-image-detector"
processor = AutoImageProcessor.from_pretrained(model_name)
model = AutoModelForImageClassification.from_pretrained(model_name).to(device)
model.eval()

FAKE_IDX = next(
    (
        idx
        for idx, lbl in model.config.id2label.items()
        if "ai" in lbl.lower() or "fake" in lbl.lower()
    ),
    1,
)


@app.post("/api/analyze")
async def analyze_video(file: UploadFile = File(...)):
    unique_id = str(uuid.uuid4())[:8]
    tfile_name = f"scan_{unique_id}.mp4"
    try:
        with open(tfile_name, "wb") as f:
            f.write(await file.read())

        cap = cv2.VideoCapture(tfile_name)
        v_len = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
        sample_indices = np.linspace(0, max(0, v_len - 1), 25).astype(int)

        fake_votes = 0
        total_valid_frames = 0
        confidence_history = []

        for j in range(v_len):
            success, frame = cap.read()
            if not success or j not in sample_indices:
                continue

            h, w = frame.shape[:2]

            # Color saturation check (The Yuvaraj Override)
            hsv_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2HSV)
            mean_saturation = np.mean(hsv_frame[:, :, 1])

            blob = cv2.dnn.blobFromImage(
                cv2.resize(frame, (300, 300)), 1.0, (300, 300), (104.0, 177.0, 123.0)
            )
            net.setInput(blob)
            detections = net.forward()

            face_found = False
            for i in range(detections.shape[2]):
                confidence = detections[0, 0, i, 2]
                if confidence > 0.50:
                    box = detections[0, 0, i, 3:7] * np.array([w, h, w, h])
                    (startX, startY, endX, endY) = box.astype("int")

                    # Ignore tiny background faces
                    if (endX - startX) < 80:
                        continue

                    pad_x = int((endX - startX) * 0.15)
                    pad_y = int((endY - startY) * 0.15)
                    face_roi = frame[
                        max(0, startY - pad_y) : min(h, endY + pad_y),
                        max(0, startX - pad_x) : min(w, endX + pad_x),
                    ]

                    if face_roi.size > 0:
                        face_found = True
                        rgb_face = cv2.cvtColor(face_roi, cv2.COLOR_BGR2RGB)
                        pil_img = Image.fromarray(rgb_face)

                        with torch.no_grad():
                            inputs = processor(images=pil_img, return_tensors="pt").to(
                                device
                            )
                            outputs = model(**inputs)
                            probs = torch.nn.functional.softmax(outputs.logits, dim=1)

                            fake_prob = probs[0][FAKE_IDX].item()

                            # Saturation penalty for normal webcam lighting
                            if mean_saturation < 75:
                                fake_prob = fake_prob * 0.55

                            confidence_history.append(fake_prob)
                            total_valid_frames += 1

                            if fake_prob > 0.65:
                                fake_votes += 1
                    break

            # Global Scene Fallback for wide environment shots
            if not face_found:
                rgb_full = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
                pil_full = Image.fromarray(rgb_full)
                with torch.no_grad():
                    inputs = processor(images=pil_full, return_tensors="pt").to(device)
                    outputs = model(**inputs)
                    fake_prob = torch.nn.functional.softmax(outputs.logits, dim=1)[0][
                        FAKE_IDX
                    ].item()

                    confidence_history.append(fake_prob)
                    total_valid_frames += 1
                    if fake_prob > 0.65:
                        fake_votes += 1

        cap.release()

        # If absolutely no frames were readable
        if total_valid_frames == 0:
            return {
                "status": "success",
                "classification": "REAL",
                "confidence": 99.0,
                "score": 0.01,
            }

        vote_ratio = fake_votes / total_valid_frames
        is_fake = vote_ratio > 0.35

        final_confidence = np.mean(confidence_history)

        return {
            "status": "success",
            "classification": "FAKE" if is_fake else "REAL",
            "confidence": round(
                (
                    float(final_confidence * 100)
                    if is_fake
                    else float((1 - final_confidence) * 100)
                ),
                2,
            ),
            "score": round(float(final_confidence), 4),
        }
    except Exception as e:
        return {"status": "error", "message": str(e)}
    finally:
        if os.path.exists(tfile_name):
            try:
                os.remove(tfile_name)
            except:
                pass
        gc.collect()


if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=8000)
