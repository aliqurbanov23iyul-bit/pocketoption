export type SoundToneType = "click" | "opened" | "win" | "loss" | "alert";
class AudioEngine {
  private clips = new Map<string, HTMLAudioElement>();
  private muted = true;
  private volume = 0.35;
  setMuted(m: boolean) {
    this.muted = m;
    if (m) this.clips.forEach((a) => a.pause());
  }
  setVolume(v: number) {
    this.volume = v;
    this.clips.forEach((a) => (a.volume = v));
  }
  play(n: SoundToneType) {
    if (this.muted) return;
    const a = this.clips.get(n) || new Audio("/assets/sounds/" + n + ".wav");
    this.clips.set(n, a);
    a.volume = this.volume;
    a.currentTime = 0;
    void a.play().catch(() => {});
  }
}
export const audioEngine = new AudioEngine();
