export class VoiceController {
  constructor({ RecognitionCtor, getInput, onState, onError, lang='en-GB', restartDelay=300, timers=globalThis }) {
    this.RecognitionCtor = RecognitionCtor;
    this.getInput = getInput;
    this.onState = onState || (()=>{});
    this.onError = onError || (()=>{});
    this.lang = lang;
    this.restartDelay = restartDelay;
    this.timers = timers;
    this.active = false;
    this.userStopped = false;
    this.recognition = null;
    this.finalText = '';
    this.restartTimer = null;
    this.sessionId = 0;
  }

  start() {
    if (!this.RecognitionCtor) {
      this.onError('Voice input is not supported in this browser. You can type instead.');
      return false;
    }
    this.stop(false);
    this.active = true;
    this.userStopped = false;
    this.sessionId += 1;
    const input = this.getInput();
    this.finalText = input ? input.value.trim() : '';
    this.onState('listening');
    this.#run(this.sessionId);
    return true;
  }

  stop(byUser=true) {
    if (this.restartTimer) {
      this.timers.clearTimeout(this.restartTimer);
      this.restartTimer = null;
    }
    if (byUser) this.userStopped = true;
    this.active = false;
    if (this.recognition) {
      const r = this.recognition;
      this.recognition = null;
      try { r.onend = null; r.onerror = null; r.onresult = null; r.stop(); } catch {}
    }
    this.onState(byUser ? 'review' : 'idle');
  }

  #scheduleRestart(id) {
    if (!this.active || this.userStopped || id !== this.sessionId) return;
    if (this.restartTimer) this.timers.clearTimeout(this.restartTimer);
    this.onState('reconnecting');
    this.restartTimer = this.timers.setTimeout(() => {
      this.restartTimer = null;
      if (this.active && !this.userStopped && id === this.sessionId) this.#run(id);
    }, this.restartDelay);
  }

  #run(id) {
    if (!this.active || this.userStopped || id !== this.sessionId) return;
    let rec;
    try {
      rec = new this.RecognitionCtor();
      this.recognition = rec;
      rec.lang = this.lang;
      rec.continuous = true;
      rec.interimResults = true;
      rec.onstart = () => this.onState('listening');
      rec.onresult = (event) => {
        if (!this.active || id !== this.sessionId) return;
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const text = String(event.results[i][0].transcript || '').trim();
          if (!text) continue;
          if (event.results[i].isFinal) this.finalText += (this.finalText ? ' ' : '') + text;
          else interim += (interim ? ' ' : '') + text;
        }
        const input = this.getInput();
        if (input) {
          input.value = (this.finalText + (interim ? ' ' + interim : '')).trim();
          input.dispatchEvent?.(new Event('input', { bubbles:true }));
        }
      };
      rec.onerror = (event) => {
        if (!this.active || id !== this.sessionId) return;
        const error = String(event?.error || 'unknown');
        if (error === 'not-allowed' || error === 'service-not-allowed') {
          this.active = false;
          this.userStopped = true;
          this.onState('blocked');
          this.onError('Microphone access is blocked. Allow microphone access for this site, then select Start speaking again, or type instead.');
          return;
        }
        if (error === 'audio-capture') {
          this.active = false;
          this.userStopped = true;
          this.onState('error');
          this.onError('The microphone could not be captured. Check the microphone and try again, or type instead.');
          return;
        }
        // no-speech, aborted, network and transient browser stops are recoverable.
      };
      rec.onend = () => {
        if (!this.active || this.userStopped || id !== this.sessionId) return;
        this.#scheduleRestart(id);
      };
      rec.start();
    } catch {
      this.#scheduleRestart(id);
    }
  }
}
