// Scene stack. The top scene receives update(); rendering starts from the
// highest scene that declares itself opaque so overlays can sit on top of a
// frozen world.

export class SceneRouter {
  constructor(game) {
    this.game = game;
    this.stack = [];
  }

  get top() {
    return this.stack[this.stack.length - 1] ?? null;
  }

  replace(scene) {
    while (this.stack.length) this.stack.pop().exit?.();
    this.push(scene);
  }

  push(scene) {
    this.top?.pause?.();
    this.stack.push(scene);
    scene.enter?.();
    this.game.bus.emit('scene:changed', { scene });
  }

  pop() {
    const scene = this.stack.pop();
    scene?.exit?.();
    this.top?.resume?.();
    this.game.bus.emit('scene:changed', { scene: this.top });
    return scene;
  }

  update(dt) {
    this.top?.update?.(dt);
  }

  render(renderer) {
    let start = this.stack.length - 1;
    while (start > 0 && !this.stack[start].opaque) start--;
    for (let i = start; i < this.stack.length; i++) this.stack[i].render?.(renderer);
  }
}
