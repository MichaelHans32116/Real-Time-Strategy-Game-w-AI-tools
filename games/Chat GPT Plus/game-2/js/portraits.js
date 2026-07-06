// js/portraits.js

const CharacterPortraits = {
    hero: `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='80' height='80' viewBox='0 0 80 80'><rect width='80' height='80' fill='%232c1e16' rx='8' stroke='%238b6508' stroke-width='3'/><rect x='25' y='25' width='30' height='35' rx='10' fill='%239e9e9e' stroke='%23333' stroke-width='2'/><rect x='30' y='32' width='20' height='10' rx='2' fill='%23111'/><line x1='35' y1='37' x2='45' y2='37' stroke='%2300ff00' stroke-width='1.5'/><path d='M25,25 Q15,10 35,5 Q40,15 40,25 Z' fill='%231976d2'/><path d='M25,60 L55,60 L60,70 L20,70 Z' fill='%23757575' stroke='%23333' stroke-width='2'/></svg>`,
    warlord: `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='80' height='80' viewBox='0 0 80 80'><rect width='80' height='80' fill='%232a0000' rx='8' stroke='%23ff0000' stroke-width='3'/><path d='M20,25 L10,15 L25,22 Z' fill='%23424242'/><path d='M60,25 L70,15 L55,22 Z' fill='%23424242'/><path d='M40,15 L40,2 L43,15 Z' fill='%23424242'/><rect x='22' y='22' width='36' height='38' rx='8' fill='%23212121' stroke='%23000' stroke-width='2.5'/><rect x='28' y='30' width='24' height='8' fill='%23000'/><circle cx='34' cy='34' r='2' fill='%23ff0000'/><circle cx='46' cy='34' r='2' fill='%23ff0000'/><path d='M25,60 L55,60 L58,72 L22,72 Z' fill='%23424242' stroke='%23000' stroke-width='2'/></svg>`,
    advisor: `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='80' height='80' viewBox='0 0 80 80'><rect width='80' height='80' fill='%231b1f38' rx='8' stroke='%233f51b5' stroke-width='3'/><path d='M25,50 Q40,80 55,50 Z' fill='%23e0e0e0'/><circle cx='40' cy='38' r='14' fill='%23ffccaa'/><path d='M20,40 Q40,10 60,40 Q40,20 20,40 Z' fill='%233f51b5'/><circle cx='35' cy='38' r='1.5' fill='%23000'/><circle cx='45' cy='38' r='1.5' fill='%23000'/><path d='M30,48 Q40,55 50,48 Z' fill='%23bdbdbd'/></svg>`,
    peasant: `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='80' height='80' viewBox='0 0 80 80'><rect width='80' height='80' fill='%233e2723' rx='8' stroke='%238d6e63' stroke-width='3'/><path d='M30,48 Q40,70 50,48 Z' fill='%239e9e9e'/><circle cx='40' cy='38' r='12' fill='%23ffccaa'/><path d='M15,35 L40,15 L65,35 Z' fill='%23d7ccc8' stroke='%238d6e63' stroke-width='2'/><circle cx='36' cy='38' r='1.5' fill='%23000'/><circle cx='44' cy='38' r='1.5' fill='%23000'/></svg>`
};

// Global keydown event listener to advance dialogues using Space or Enter key
window.addEventListener('keydown', (event) => {
    if (window.gameInstance && window.gameInstance.isDialogueActive) {
        if (event.key === ' ' || event.key === 'Enter') {
            event.preventDefault();
            window.gameInstance.advanceDialogue();
        }
    }
});
