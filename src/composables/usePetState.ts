import { ref, computed } from "vue";

export type PetState = "idle" | "walking" | "jumping";
export type PetDirection = "left" | "right";

export function usePetState() {
  const state = ref<PetState>("idle");
  const direction = ref<PetDirection>("right");

  const isFlipped = computed(() => direction.value === "left");
  const showFront = computed(() => state.value === "idle" || state.value === "jumping");

  let stateTimer = 0;
  let nextStateTransition = randomInterval(3000, 8000);
  let jumpStartTime = 0;
  const jumpDuration = 500;

  function randomInterval(min: number, max: number) {
    return Math.random() * (max - min) + min;
  }

  function update(deltaTime: number) {
    if (state.value === "jumping") {
      const elapsed = Date.now() - jumpStartTime;
      if (elapsed >= jumpDuration) {
        state.value = "idle";
        stateTimer = 0;
        nextStateTransition = randomInterval(3000, 8000);
      }
      return;
    }

    stateTimer += deltaTime;

    if (stateTimer >= nextStateTransition) {
      if (state.value === "idle") {
        if (Math.random() < 0.1) {
          state.value = "jumping";
          jumpStartTime = Date.now();
        } else {
          state.value = "walking";
          direction.value = Math.random() < 0.5 ? "left" : "right";
          nextStateTransition = randomInterval(2000, 5000);
        }
      } else if (state.value === "walking") {
        state.value = "idle";
        nextStateTransition = randomInterval(3000, 8000);
      }
      stateTimer = 0;
    }
  }

  function stopWalking() {
    if (state.value === "walking") {
      state.value = "idle";
      stateTimer = 0;
      nextStateTransition = randomInterval(3000, 8000);
    }
  }

  function pause() {
    stateTimer = 0;
  }

  function resume() {
    stateTimer = 0;
    nextStateTransition = randomInterval(1000, 3000);
  }

  return {
    state,
    direction,
    isFlipped,
    showFront,
    update,
    stopWalking,
    pause,
    resume,
    jumpDuration,
    jumpStartTime: () => jumpStartTime,
  };
}
