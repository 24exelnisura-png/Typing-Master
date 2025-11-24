document.addEventListener('DOMContentLoaded', () => {
    // --- Data Teks Latihan ---
    const TYPING_TEXT = "A dedicated learner finds joy in every keystroke, transforming consistent practice into fluid speed. Focus on accuracy first, and speed will naturally follow. Remember, mastery of the keyboard is a journey, not a single destination.";

    // --- Elemen DOM ---
    const textDisplay = document.getElementById('textDisplay');
    const textInput = document.getElementById('textInput');
    const startButton = document.getElementById('startButton');
    const resetButton = document.getElementById('resetButton');
    const wpmValue = document.getElementById('wpmValue');
    const accuracyValue = document.getElementById('accuracyValue');
    const timerValue = document.getElementById('timerValue');
    const errorValue = document.getElementById('errorValue');

    // --- Status Aplikasi ---
    let timer;
    let timeRemaining = 60; // Default time in seconds
    let testStarted = false;
    let errors = 0;
    let typedChars = 0;
    let currentInput = "";

    // --- 1. INITIAL SETUP ---

    // Fungsi untuk memuat dan merender teks ke dalam elemen display
    function loadText() {
        textDisplay.innerHTML = '';
        TYPING_TEXT.split('').forEach(char => {
            const span = document.createElement('span');
            span.textContent = char;
            textDisplay.appendChild(span);
        });
        // Set karakter pertama sebagai "current"
        textDisplay.children[0].classList.add('char-current');
        timerValue.textContent = `${timeRemaining}s`;
        
        // Atur ulang status statistik
        wpmValue.textContent = 0;
        accuracyValue.textContent = '0%';
        errorValue.textContent = 0;
    }

    // Fungsi untuk mereset semua status
    function resetTest() {
        clearInterval(timer);
        testStarted = false;
        timeRemaining = 60;
        errors = 0;
        typedChars = 0;
        currentInput = "";

        textInput.value = '';
        textInput.disabled = true;
        
        startButton.disabled = false;
        resetButton.disabled = true;
        
        loadText();
    }

    // --- 2. LOGIKA PERHITUNGAN ---

    // Fungsi untuk menghitung WPM (Words Per Minute)
    function calculateWPM() {
        // Asumsi: 1 kata = 5 karakter
        const correctChars = typedChars - errors;
        const minutes = (60 - timeRemaining) / 60;
        
        if (minutes <= 0) return 0;

        const wpm = Math.round((correctChars / 5) / minutes);
        return Math.max(0, wpm); // Pastikan WPM tidak negatif
    }

    // Fungsi untuk menghitung Akurasi
    function calculateAccuracy() {
        if (typedChars === 0) return 0;
        const correctChars = typedChars - errors;
        return Math.round((correctChars / typedChars) * 100);
    }

    // Fungsi untuk memperbarui semua statistik di UI
    function updateStats() {
        const wpm = calculateWPM();
        const accuracy = calculateAccuracy();
        
        wpmValue.textContent = wpm;
        accuracyValue.textContent = `${accuracy}%`;
        errorValue.textContent = errors;
        timerValue.textContent = `${timeRemaining}s`;
    }

    // --- 3. LOGIKA TIMER ---

    function startTimer() {
        timer = setInterval(() => {
            timeRemaining--;
            updateStats();

            if (timeRemaining <= 0) {
                endTest();
            }
        }, 1000);
    }

    // --- 4. LOGIKA INPUT DAN VALIDASI ---

    function handleInput(e) {
        if (!testStarted) return;
        
        const textToCompare = TYPING_TEXT;
        currentInput = textInput.value;
        const len = currentInput.length;
        typedChars = len;
        
        // Batasi input sesuai panjang teks latihan
        if (len > textToCompare.length) {
            textInput.value = currentInput.substring(0, textToCompare.length);
            return;
        }

        let currentErrors = 0;

        // Iterasi melalui setiap karakter yang diketik
        for (let i = 0; i < textToCompare.length; i++) {
            const charSpan = textDisplay.children[i];
            const charTyped = currentInput[i];

            charSpan.classList.remove('char-current', 'char-correct', 'char-incorrect');
            
            if (i < len) {
                // Karakter telah diketik
                if (charTyped === textToCompare[i]) {
                    charSpan.classList.add('char-correct');
                } else {
                    charSpan.classList.add('char-incorrect');
                    currentErrors++;
                }
            }
            
            // Tandai karakter berikutnya yang akan diketik
            if (i === len) {
                charSpan.classList.add('char-current');
            }
        }
        
        errors = currentErrors;
        updateStats();

        // Cek apakah tes selesai
        if (len === textToCompare.length) {
            endTest();
        }
    }
    
    // --- 5. LOGIKA START/END TEST ---

    function startTest() {
        if (testStarted) return;
        
        testStarted = true;
        textInput.disabled = false;
        textInput.focus();
        
        startButton.disabled = true;
        resetButton.disabled = false;
        
        // Reset dan mulai timer
        resetTest();
        testStarted = true; // Set lagi setelah reset
        textInput.disabled = false;
        textInput.focus();
        
        startTimer();
    }

    function endTest() {
        clearInterval(timer);
        testStarted = false;
        textInput.disabled = true;
        
        // Final update statistik
        updateStats();

        // Tampilkan hasil akhir
        const finalWPM = calculateWPM();
        const finalAccuracy = calculateAccuracy();
        
        // Menggunakan alert sederhana sebagai pengganti modal kustom
        const message = `Test Finished!\n\nFinal WPM: ${finalWPM}\nAccuracy: ${finalAccuracy}%\nErrors: ${errors}`;
        alert(message); 

        startButton.disabled = false;
        resetButton.disabled = false;
    }

    // --- 6. EVENT LISTENERS ---

    startButton.addEventListener('click', startTest);
    resetButton.addEventListener('click', resetTest);
    textInput.addEventListener('input', handleInput);

    // Inisialisasi aplikasi saat dimuat
    loadText();
});