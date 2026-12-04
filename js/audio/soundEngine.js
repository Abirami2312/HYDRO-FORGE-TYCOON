export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.enabled = false;
    this.initialized = false;

    this.masterGain = null;
    this.osc1 = null;
    this.osc2 = null;
    this.gain1 = null;
    this.gain2 = null;
    this.waterGain = null;
    this.waterFilter = null;
    this.alarmTimer = 0;
  }

  initContext() {
    if (this.initialized) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.25;
    this.masterGain.connect(this.ctx.destination);

    // Turbine #01 Hum Oscillator
    this.osc1 = this.ctx.createOscillator();
    this.osc1.type = 'sawtooth';
    this.osc1.frequency.value = 55;
    const filter1 = this.ctx.createBiquadFilter();
    filter1.type = 'lowpass';
    filter1.frequency.value = 180;
    this.gain1 = this.ctx.createGain();
    this.gain1.gain.value = 0;
    this.osc1.connect(filter1).connect(this.gain1).connect(this.masterGain);
    this.osc1.start();

    // Turbine #02 Hum Oscillator
    this.osc2 = this.ctx.createOscillator();
    this.osc2.type = 'triangle';
    this.osc2.frequency.value = 60;
    this.gain2 = this.ctx.createGain();
    this.gain2.gain.value = 0;
    this.osc2.connect(this.gain2).connect(this.masterGain);
    this.osc2.start();

    // Procedural White Noise Buffer for Penstock & Spillway Water Rush
    const bufferSize = this.ctx.sampleRate * 2;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noiseSource = this.ctx.createBufferSource();
    noiseSource.buffer = noiseBuffer;
    noiseSource.loop = true;

    this.waterFilter = this.ctx.createBiquadFilter();
    this.waterFilter.type = 'bandpass';
    this.waterFilter.frequency.value = 320;
    this.waterFilter.Q.value = 0.8;

    this.waterGain = this.ctx.createGain();
    this.waterGain.gain.value = 0;

    noiseSource.connect(this.waterFilter).connect(this.waterGain).connect(this.masterGain);
    noiseSource.start();

    this.initialized = true;
  }

  toggle() {
    this.initContext();
    if (!this.ctx) return false;

    this.enabled = !this.enabled;
    if (this.enabled && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    if (!this.enabled && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
    } else if (this.enabled && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(0.25, this.ctx.currentTime, 0.05);
      this.playClick(680);
    }
    return this.enabled;
  }

  playClick(freq = 520) {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(gain).connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.075);
  }

  playAlarmPulse() {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(740, now);
    osc.frequency.setValueAtTime(520, now + 0.12);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.connect(gain).connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  update(telemetry, deltaSeconds) {
    if (!this.enabled || !this.initialized || !this.ctx) return;
    const now = this.ctx.currentTime;

    // Map RPM (0 - 4500) to turbine hum pitch & volume
    const r1Norm = Math.min(1, (telemetry.rpm1 || 0) / 4000);
    const r2Norm = Math.min(1, (telemetry.rpm2 || 0) / 4000);

    this.osc1.frequency.setTargetAtTime(48 + r1Norm * 95, now, 0.08);
    this.gain1.gain.setTargetAtTime(r1Norm > 0.01 ? 0.06 + r1Norm * 0.16 : 0, now, 0.08);

    this.osc2.frequency.setTargetAtTime(52 + r2Norm * 102, now, 0.08);
    this.gain2.gain.setTargetAtTime(r2Norm > 0.01 ? 0.05 + r2Norm * 0.14 : 0, now, 0.08);

    // Map total outflow + spillway to water rush intensity
    const flowNorm = Math.min(1, (telemetry.totalOutflow || 0) / 380);
    const spillwayBoost = telemetry.spillwayOpen ? 0.14 : 0;
    this.waterFilter.frequency.setTargetAtTime(240 + flowNorm * 420, now, 0.1);
    this.waterGain.gain.setTargetAtTime(flowNorm * 0.22 + spillwayBoost, now, 0.1);

    // Trigger periodic klaxon during overspeed or reservoir alert
    if (telemetry.hasAlert) {
      this.alarmTimer += deltaSeconds;
      if (this.alarmTimer >= 1.1) {
        this.alarmTimer = 0;
        this.playAlarmPulse();
      }
    } else {
      this.alarmTimer = 0.9;
    }
  }

  stopAll() {
    if (this.enabled && this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
    }
    this.enabled = false;
  }
}