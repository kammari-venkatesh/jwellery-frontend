// AnimationEvent for jsdom. Imported FIRST by setup.js, before react-dom loads: React picks the
// animationend event name once at load and, without AnimationEvent, listens for the webkit name.
// jsdom lacks AnimationEvent; without it React listens for the webkit-prefixed name and
// `onAnimationEnd` never fires in tests. Defined before react-dom loads (setup file).
if (typeof window !== 'undefined' && !('AnimationEvent' in window)) {
  window.AnimationEvent = class AnimationEvent extends Event {
    constructor(type, init = {}) {
      super(type, init);
      this.animationName = init.animationName ?? '';
      this.elapsedTime = init.elapsedTime ?? 0;
      this.pseudoElement = init.pseudoElement ?? '';
    }
  };
}
