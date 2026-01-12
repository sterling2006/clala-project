from flask import Flask, render_template, request, jsonify

app = Flask(__name__)

def calculate_cognitive_load(data):
    time_score = min(data["time"] / 300, 1)
    pause_score = min(data["pauses"] / 5, 1)
    error_score = 1 - data["quiz_score"]
    response_delay = min(data["response_time"] / 60, 1)

    cls = (0.3 * time_score +
           0.25 * pause_score +
           0.25 * error_score +
           0.2 * response_delay)

    if cls > 0.7:
        level = "HIGH"
    elif cls > 0.4:
        level = "MEDIUM"
    else:
        level = "LOW"

    return cls, level

@app.route("/")
def home():
    return render_template("index.html")

@app.route("/analyze", methods=["POST"])
def analyze():
    data = request.json
    score, level = calculate_cognitive_load(data)

    return jsonify({
        "cognitive_load_score": round(score, 2),
        "level": level
    })

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=10000)

