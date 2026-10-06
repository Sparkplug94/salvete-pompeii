// Two flavours of state machine:
//
//  StateMachine      – behavioural FSM with enter/update/exit hooks, used for
//                      things that *run* (train ride, encounter phases, ...).
//  TransitionTable   – pure event-driven FSM (state + event → next state),
//                      used for data lifecycles like word mastery.

export class StateMachine {
  constructor(owner, states, initial) {
    this.owner = owner;
    this.states = states;
    this.current = null;
    this.name = null;
    this.time = 0;
    if (initial) this.go(initial);
  }

  go(name, arg) {
    if (!this.states[name]) throw new Error(`Unknown state "${name}"`);
    this.current?.exit?.call(this.owner, name);
    const prev = this.name;
    this.name = name;
    this.current = this.states[name];
    this.time = 0;
    this.current.enter?.call(this.owner, prev, arg);
  }

  is(...names) {
    return names.includes(this.name);
  }

  update(dt) {
    this.time += dt;
    this.current?.update?.call(this.owner, dt, this.time);
  }
}

export class TransitionTable {
  // table: { state: { EVENT: nextState } }
  constructor(table, initial) {
    this.table = table;
    this.initial = initial;
  }

  next(state, event) {
    return this.table[state ?? this.initial]?.[event] ?? state ?? this.initial;
  }

  can(state, event) {
    return Boolean(this.table[state ?? this.initial]?.[event]);
  }
}
