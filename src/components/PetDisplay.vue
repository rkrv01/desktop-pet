<script setup lang="ts">
import { ref, onMounted, onUnmounted } from "vue";
import { usePetState } from "@/composables/usePetState";
import { usePetMovement } from "@/composables/usePetMovement";
import { useDrag } from "@/composables/useDrag";
import cat1 from "@/assets/cat-1.png";
import cat2 from "@/assets/cat-2.png";
import cat3 from "@/assets/cat-3.png";

const catImages = [cat1, cat2, cat3];
const currentCat = ref(cat1);

const { state, direction, isFlipped, showFront, update, stopWalking, pause, resume, jumpDuration, jumpStartTime } =
  usePetState();
const { initPosition, update: updateMovement } = usePetMovement();

const petImage = ref<HTMLImageElement>();
let animFrameId = 0;
let lastTime = 0;

const { isDragging, onMouseDown } = useDrag(
  () => pause(),
  () => resume()
);

async function gameLoop(time: number) {
  const deltaTime = lastTime ? time - lastTime : 16;
  lastTime = time;

  if (!isDragging.value) {
    update(deltaTime);
    const result = await updateMovement(
      state.value,
      direction.value,
      deltaTime,
      jumpDuration,
      jumpStartTime
    );
    if (result.hitBoundary) {
      stopWalking();
    }
  }

  animFrameId = requestAnimationFrame(gameLoop);
}

onMounted(async () => {
  // Randomly select a cat image
  const randomIndex = Math.floor(Math.random() * catImages.length);
  currentCat.value = catImages[randomIndex];

  await initPosition();
  animFrameId = requestAnimationFrame(gameLoop);
});

onUnmounted(() => {
  cancelAnimationFrame(animFrameId);
});
</script>

<template>
  <div class="pet-container">
    <img
      ref="petImage"
      :src="currentCat"
      class="pet-image"
      :class="{
        flipped: isFlipped,
        jumping: state === 'jumping',
      }"
      @mousedown="onMouseDown"
      draggable="false"
    />
  </div>
</template>

<style scoped>
.pet-container {
  width: 100vw;
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  user-select: none;
}

.pet-image {
  width: 180px;
  height: 180px;
  object-fit: contain;
  cursor: grab;
  transition: transform 0.1s ease;
}

.pet-image:active {
  cursor: grabbing;
}

.pet-image.flipped {
  transform: scaleX(-1);
}

.pet-image.jumping {
  animation: bounce 0.5s ease;
}

@keyframes bounce {
  0% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-80px);
  }
  100% {
    transform: translateY(0);
  }
}
</style>
