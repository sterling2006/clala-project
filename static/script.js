let startTime = Date.now();
let pauses = 0;

let loadCounts = {
    LOW: 0,
    MEDIUM: 0,
    HIGH: 0
};

let pieChart = null;

/* ---------- PAUSE BUTTON ---------- */
function pause() {
    pauses++;
    alert("⏸ Learning paused. Take a short break!");
    startTime = Date.now();
}

function toggleDarkMode() {
    document.body.classList.toggle("dark");
}
// ---------- SAMPLE QUIZ QUESTIONS ----------
const questions = [{
        q: "What does CPU stand for?",
        options: ["Central Processing Unit", "Computer Power Unit", "Central Program Unit", "Control Processing Unit"],
        correct: 0
    },
    {
        q: "Which language is used for web development?",
        options: ["Python", "HTML", "C", "Java"],
        correct: 1
    },
    {
        q: "Which device is used to store data permanently?",
        options: ["RAM", "Cache", "Hard Disk", "Register"],
        correct: 2
    }
];

let currentQuestion = 0;

function loadQuestion() {
    const q = questions[currentQuestion];
    document.getElementById("question").innerText = q.q;

    const buttons = document.querySelectorAll(".quiz-buttons button");
    buttons.forEach((btn, index) => {
        btn.innerText = q.options[index];
    });
}

function answerQuiz(selectedIndex) {
    const correctIndex = questions[currentQuestion].correct;

    // Correct → Low load, Wrong → High load
    if (selectedIndex === correctIndex) {
        submitQuiz(0.9); // Correct
    } else {
        submitQuiz(0.4); // Wrong
    }

    // Move to next question
    currentQuestion = (currentQuestion + 1) % questions.length;

    setTimeout(loadQuestion, 500);
}

/* ---------- PIE CHART INIT ---------- */
function initPieChart() {
    const canvas = document.getElementById("pieChart");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");

    pieChart = new Chart(ctx, {
        type: "pie",
        data: {
            labels: ["Low", "Medium", "High"],
            datasets: [{
                data: [0, 0, 0],
                backgroundColor: ["#2ecc71", "#f1c40f", "#e74c3c"]
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { position: "bottom" }
            }
        }
    });
}

/* ---------- QUIZ BUTTON ---------- */
function submitQuiz(score) {
    let timeSpent = (Date.now() - startTime) / 1000;

    fetch("/analyze", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                time: timeSpent,
                pauses: pauses,
                quiz_score: score,
                response_time: timeSpent
            })
        })
        .then(res => res.json())
        .then(result => {
            const resultText = document.getElementById("result");
            const progress = document.getElementById("progress");

            if (result.level === "HIGH") {
                resultText.innerHTML = "🔴 High Cognitive Load – थोड़ा आराम करें";
                resultText.style.color = "#e74c3c";
                progress.style.width = "90%";
                progress.style.background = "#e74c3c";

                // 😟 Concerned Hindi voice
                speak(
                    "आप पर अभी मानसिक दबाव अधिक है। कृपया थोड़ा आराम करें।",
                    "concerned"
                );

            } else if (result.level === "MEDIUM") {
                resultText.innerHTML = "🟡 Medium Cognitive Load – धीरे धीरे समझते हैं";
                resultText.style.color = "#f1c40f";
                progress.style.width = "60%";
                progress.style.background = "#f1c40f";

                // 😐 Supportive Hindi voice
                speak(
                    "सब ठीक है। आइए इसे धीरे धीरे समझते हैं।",
                    "neutral"
                );

            } else {
                resultText.innerHTML = "🟢 Low Cognitive Load – बहुत बढ़िया!";
                resultText.style.color = "#2ecc71";
                progress.style.width = "30%";
                progress.style.background = "#2ecc71";

                // 😊 Encouraging Hindi voice
                speak(
                    "आप बहुत अच्छा कर रहे हैं। इसी तरह आगे बढ़ते रहें।",
                    "happy"
                );
            }


            // ---------- UPDATE COGNITIVE LOAD HISTORY ----------
            const historyList = document.getElementById("history");

            if (historyList) {
                const item = document.createElement("li");

                item.innerText =
                    new Date().toLocaleTimeString() + " → " + result.level;

                if (result.level === "HIGH") item.className = "high";
                else if (result.level === "MEDIUM") item.className = "medium";
                else item.className = "low";

                historyList.prepend(item);
            }


            // Update pie chart
            if (pieChart) {
                loadCounts[result.level]++;
                pieChart.data.datasets[0].data = [
                    loadCounts.LOW,
                    loadCounts.MEDIUM,
                    loadCounts.HIGH
                ];
                pieChart.update();
            }
        })
        .catch(err => {
            console.error("Quiz Error:", err);
            alert("Something went wrong. Check console.");
        });
}

/* ---------- LOAD ---------- */
window.addEventListener("load", initPieChart);

function speak(text, emotion) {
    if (!("speechSynthesis" in window)) return;

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);

    // Select Hindi voice if available
    const voices = window.speechSynthesis.getVoices();
    const hindiVoice = voices.find(v => v.lang === "hi-IN");

    if (hindiVoice) {
        utterance.voice = hindiVoice;
    }

    // Emotion-based voice tuning
    if (emotion === "happy") {
        utterance.rate = 1.1;
        utterance.pitch = 1.3;
    } else if (emotion === "neutral") {
        utterance.rate = 1.0;
        utterance.pitch = 1.0;
    } else if (emotion === "concerned") {
        utterance.rate = 0.85;
        utterance.pitch = 0.8;
    }

    utterance.volume = 1;
    window.speechSynthesis.speak(utterance);
}
window.addEventListener("load", () => {
    initPieChart();
    loadQuestion();
});