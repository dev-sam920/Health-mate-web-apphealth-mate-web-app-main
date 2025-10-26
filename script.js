// HealthMate App - Vanilla JS Health Reminder
class HealthMate {
  constructor() {
    this.reminderInterval = null
    this.isRunning = false
    this.reminderCount = 0
    this.audioContext = null
    this.isSoundPlaying = false

    // DOM Elements
    this.reminderTypeSelect = document.getElementById("reminderType")
    this.intervalInput = document.getElementById("interval")
    this.startBtn = document.getElementById("startBtn")
    this.stopBtn = document.getElementById("stopBtn")
    this.chatArea = document.getElementById("chatArea")
    this.statusDisplay = document.getElementById("statusDisplay")
    this.statusText = document.getElementById("statusText")

    // Reminder messages
    this.messages = {
      water: {
        reminder: "💧 Time to drink some water! Stay hydrated!",
        responses: [
          "💧 Great job staying hydrated!",
          "💧 You're doing amazing! Keep it up!",
          "💧 Hydration is key to wellness!",
          "💧 Nice work! Your body will thank you!",
        ],
      },
      medicine: {
        reminder: "💊 Time to take your medicine!",
        responses: [
          "💊 Excellent! You're taking care of yourself!",
          "💊 Great job staying on top of your health!",
          "💊 You're doing great! Keep it up!",
          "💊 Nice work! Your health matters!",
        ],
      },
      stretch: {
        reminder: "🧘 Time to stretch! Let's get those muscles moving!",
        responses: [
          "🧘 Awesome! Stretching keeps you flexible!",
          "🧘 Great job! Your body feels better already!",
          "🧘 You're taking care of yourself! Keep it up!",
          "🧘 Nice work! Movement is medicine!",
        ],
      },
    }

    this.initEventListeners()
    this.requestNotificationPermission()
    this.initAudioContext()
  }

  initEventListeners() {
    this.startBtn.addEventListener("click", () => this.startReminder())
    this.stopBtn.addEventListener("click", () => this.stopReminder())
    document.addEventListener("click", () => this.initAudioContext(), { once: true })
  }

  initAudioContext() {
    if (!this.audioContext) {
      try {
        const AudioContext = window.AudioContext || window.webkitAudioContext
        this.audioContext = new AudioContext()
      } catch (e) {
        console.log("Web Audio API not supported")
      }
    }
  }

  playDingSound() {
    if (!this.audioContext || this.isSoundPlaying) return

    this.isSoundPlaying = true

    try {
      const ctx = this.audioContext
      const now = ctx.currentTime

      // Create oscillator for the ding sound
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()

      osc.connect(gain)
      gain.connect(ctx.destination)

      // Set frequency for a pleasant "ding" (E5 note: 659.25 Hz)
      osc.frequency.setValueAtTime(659.25, now)
      osc.frequency.exponentialRampToValueAtTime(329.63, now + 0.5)

      // Set volume envelope
      gain.gain.setValueAtTime(0.3, now)
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5)

      // Play the sound
      osc.start(now)
      osc.stop(now + 0.5)

      // Reset flag after sound finishes
      setTimeout(() => {
        this.isSoundPlaying = false
      }, 500)
    } catch (e) {
      console.log("Error playing sound:", e)
      this.isSoundPlaying = false
    }
  }

  requestNotificationPermission() {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission()
    }
  }

  startReminder() {
    const reminderType = this.reminderTypeSelect.value
    const interval = Number.parseInt(this.intervalInput.value)

    if (!interval || interval < 1) {
      this.addMessage("⚠️ Please enter a valid time interval!", "bot")
      return
    }

    this.isRunning = true
    this.reminderCount = 0
    this.startBtn.style.display = "none"
    this.stopBtn.style.display = "block"
    this.statusDisplay.style.display = "block"
    this.reminderTypeSelect.disabled = true
    this.intervalInput.disabled = true

    this.addMessage(`✅ Reminder started! I'll remind you every ${interval} minutes.`, "bot")
    this.updateStatus(reminderType, interval)

    // First reminder after the interval
    this.reminderInterval = setInterval(
      () => {
        this.triggerReminder(reminderType)
      },
      interval * 60 * 1000,
    )

    // Also trigger first reminder immediately for demo purposes (optional)
    // Uncomment the line below if you want the first reminder to trigger immediately
    // this.triggerReminder(reminderType);
  }

  stopReminder() {
    if (this.reminderInterval) {
      clearInterval(this.reminderInterval)
    }

    this.isRunning = false
    this.startBtn.style.display = "block"
    this.stopBtn.style.display = "none"
    this.statusDisplay.style.display = "none"
    this.reminderTypeSelect.disabled = false
    this.intervalInput.disabled = false

    this.addMessage("⏹️ Reminder stopped. Feel free to start again anytime!", "bot")
  }

  triggerReminder(reminderType) {
    this.reminderCount++
    const reminderData = this.messages[reminderType]

    this.playDingSound()

    // Add reminder message to chat
    this.addMessage(reminderData.reminder, "bot")

    // Show browser notification
    this.showNotification(reminderType, reminderData.reminder)

    // Add encouraging response after a short delay
    setTimeout(() => {
      const randomResponse = reminderData.responses[Math.floor(Math.random() * reminderData.responses.length)]
      this.addMessage(randomResponse, "bot")
    }, 1500)
  }

  showNotification(reminderType, message) {
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification("💚 HealthMate Reminder", {
        body: message,
        icon: "💧",
        tag: "healthmate-reminder",
        requireInteraction: false,
      })
    }
  }

  addMessage(text, sender) {
    const messageDiv = document.createElement("div")
    messageDiv.className = `message message-${sender}`

    const messageText = document.createElement("span")
    messageText.className = "message-text"
    messageText.textContent = text

    messageDiv.appendChild(messageText)
    this.chatArea.appendChild(messageDiv)

    // Auto-scroll to bottom
    this.chatArea.scrollTop = this.chatArea.scrollHeight
  }

  updateStatus(reminderType, interval) {
    const reminderEmoji = {
      water: "💧",
      medicine: "💊",
      stretch: "🧘",
    }

    const reminderName = {
      water: "Drink Water",
      medicine: "Take Medicine",
      stretch: "Stretch",
    }

    this.statusText.textContent = `${reminderEmoji[reminderType]} ${reminderName[reminderType]} every ${interval} minute${interval > 1 ? "s" : ""}`
  }
}

// Initialize the app when DOM is ready
document.addEventListener("DOMContentLoaded", () => {
  new HealthMate()
})
