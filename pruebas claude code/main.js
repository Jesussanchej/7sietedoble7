import gsap from 'gsap';

const cards = document.querySelectorAll('.carousel-card');
const prevBtn = document.getElementById('prev');
const nextBtn = document.getElementById('next');
const titleEl = document.getElementById('item-title');
const descEl = document.getElementById('item-desc');

const itemsData = [
  { title: "Amber Blend", desc: "Notas aromáticas a chocolate amargo, frutos rojos y un sutil toque cítrico de mandarina." },
  { title: "Volcán Oscuro", desc: "Tueste intenso con cuerpo denso, notas profundas de cacao y avellana tostada." },
  { title: "Ethereal Geisha", desc: "Edición limitada con notas florales de jazmín, durazno blanco y miel silvestre." },
  { title: "Golden Roast", desc: "Equilibrio perfecto con cuerpo suave, matices de caramelo y vainilla natural." },
  { title: "Velvet Mocha", desc: "Sabor aterciopelado con crema persistente, toques de nuez moscada y chocolate." },
  { title: "Cuzco Reserve", desc: "Cosecha de altura con notas a frutos secos, caña de azúcar y cuerpo medio." },
  { title: "Java Supreme", desc: "Intenso y especiado con un retrogusto limpio y persistente en el paladar." },
  { title: "Sumatra Peak", desc: "Aromas terrosos profundos, baja acidez y un perfil herbal inconfundible." }
];

let currentIndex = 3; // Empezar centrado

function updateCarousel() {
  cards.forEach((card, i) => {
    const offset = i - currentIndex;
    const absOffset = Math.abs(offset);

    // Configuración del arco 3D ampliado para más tarjetas
    const xPos = offset * 200;
    const zPos = -absOffset * 160;
    const rotateY = offset * -22;
    const scale = Math.max(0.65, 1 - absOffset * 0.12);
    const opacity = absOffset > 3 ? 0 : 1 - absOffset * 0.25;

    gsap.to(card, {
      x: xPos,
      z: zPos,
      rotateY: rotateY,
      scale: scale,
      opacity: opacity,
      zIndex: 15 - absOffset,
      duration: 0.7,
      ease: 'power3.out'
    });

    if (offset === 0) {
      card.style.pointerEvents = 'auto';
      card.style.filter = 'brightness(1)';
    } else {
      card.style.pointerEvents = 'none';
      card.style.filter = 'brightness(0.5)';
    }
  });

  if (itemsData[currentIndex]) {
    titleEl.textContent = itemsData[currentIndex].title;
    descEl.textContent = itemsData[currentIndex].desc;
  }
}

nextBtn.addEventListener('click', () => {
  if (currentIndex < cards.length - 1) {
    currentIndex++;
    updateCarousel();
  }
});

prevBtn.addEventListener('click', () => {
  if (currentIndex > 0) {
    currentIndex--;
    updateCarousel();
  }
});

cards.forEach((card, i) => {
  card.addEventListener('click', () => {
    currentIndex = i;
    updateCarousel();
  });
});

// Inicializar
updateCarousel();
