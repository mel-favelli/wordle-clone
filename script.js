import { WORDS } from "./words.js";
import { NAMES } from "./categories/names.js";
import { CITIES } from "./categories/cities.js";
import { ANIMALS } from "./categories/animals.js";


function animateCSS(element, animation, prefix = 'animate__') {
    return new Promise((resolve, reject) => {
        const animationName = `${prefix}${animation}`;
        const node = element;

        node.style.setProperty('--animate-duration', '0.3s');
        node.classList.add(`${prefix}animated`, animationName);

        function handleAnimationEnd(event) {
            event.stopPropagation();
            node.classList.remove(`${prefix}animated`, animationName);
            resolve('Animation ended');
        }

        node.addEventListener('animationend', handleAnimationEnd, {
            once: true
        });
    });
}

const categories = {
    classic: WORDS,
    names: NAMES,
    cities: CITIES,
    animals: ANIMALS
};

let activeWords = categories[
    document.getElementById("category").value
].map(word => word.toLowerCase().trim());

const NUMBER_OF_GUESSES = 6;
let guessesRemaining = NUMBER_OF_GUESSES;
let currentGuess = [];
let nextLetter = 0;
let rightGuessString = activeWords[
    Math.floor(Math.random() * activeWords.length)];
console.log(rightGuessString)


function initBoard() {
    let board = document.getElementById("game-board");

    for (let i = 0; i < NUMBER_OF_GUESSES; i++) {
        let row = document.createElement("div")
        row.className = "letter-row"

        for (let j = 0; j < 5; j++) {
            let box = document.createElement("div")
            box.className = "letter-box"
            row.appendChild(box)
        }

        board.appendChild(row)
    }
}

initBoard()

document.addEventListener("keyup", (e) => {

    if (e.target.tagName === "SELECT") {
        return;
    }

    if (guessesRemaining === 0) {
        return
    }

    let pressedKey = String(e.key)
    if (pressedKey === "Backspace" && nextLetter !== 0) {
        deleteLetter()
        return
    }

    if (pressedKey === "Enter") {
        console.log("Enter key detected");
        checkGuess();
        return;
    }

    let found = pressedKey.match(/[a-z]/gi)
    if (!found || found.length > 1) {
        return
    } else {
        insertLetter(pressedKey)
    }
})

// INSERT LETTER FUNCTION

function insertLetter (pressedKey) {
    if (nextLetter === 5) {
        return
    }
    pressedKey = pressedKey.toLowerCase()

    let row = document.getElementsByClassName("letter-row")[6 - guessesRemaining]
    let box = row.children[nextLetter]
    box.textContent = pressedKey
    box.classList.add("filled-box")
    currentGuess.push(pressedKey)
    nextLetter += 1

    animateCSS(box, "pulse")
}


// DELETE LETTER FUNCTION

function deleteLetter () {
    let row = document.getElementsByClassName("letter-row")[6 - guessesRemaining]
    let box = row.children[nextLetter - 1]
    box.textContent = ""
    box.classList.remove("filled-box")
    currentGuess.pop()
    nextLetter -= 1
}

// CHECK GUESS FUNCTION

function checkGuess () {
    let row = document.getElementsByClassName("letter-row")[6 - guessesRemaining]
    let guessString = ''
    let rightGuess = Array.from(rightGuessString)

    for (const val of currentGuess) {
        guessString += val
    }

    console.log("Current guess:", currentGuess);
    console.log("Guess string:", guessString);
    console.log("Guess length:", guessString.length);
    console.log("Next letter:", nextLetter);

    if (guessString.length != 5) {
       toastr.error("Not enough letters!")
        return
    }

    console.log("Selected category:", document.getElementById("category").value);
    console.log("Entered guess:", guessString);
    console.log("Active words:", activeWords);
    console.log("Word exists:", activeWords.includes(guessString));

    if (!activeWords.includes(guessString)) {
        toastr.error("Word not in this category!")
        return;
    }


    for (let i = 0; i < 5; i++) {
        let letterColor = ''
        let box = row.children[i]
        let letter = currentGuess[i]

        let letterPosition = rightGuess.indexOf(currentGuess[i])
        // is letter in the correct guess
        if (letterPosition === -1) {
            letterColor = 'grey'
        } else {
            // now, letter is definitely in word
            // if letter index and right guess index are the same
            // letter is in the right position 
            if (currentGuess[i] === rightGuess[i]) {
                // shade green 
                letterColor = 'green'
            } else {
                // shade box yellow
                letterColor = 'yellow'
            }

            rightGuess[letterPosition] = "#"
        }

        let delay = 250 * i
        setTimeout(()=> {
            if (!box.isConnected) return;
            // flip box
            animateCSS(box, 'flipInX')
            // shade box
            box.style.backgroundColor = letterColor
            shadeKeyBoard(letter, letterColor)
        }, delay)
    }

    if (guessString === rightGuessString) {
        toastr.success("You guessed right! Game over!")
        guessesRemaining = 0
        return
    } else {
        guessesRemaining -= 1;
        currentGuess = [];
        nextLetter = 0;

        if (guessesRemaining === 0) {
            toastr.error("You've run out of guesses! Game over!")
            toastr.info(`The right word was: "${rightGuessString}"`)
        }
    }
}

// SHADE KEYBOARD FUNCTION

function shadeKeyBoard(letter, color) {
    for (const elem of document.getElementsByClassName("keyboard-button")) {
        if (elem.textContent === letter) {
            let oldColor = elem.style.backgroundColor
            if (oldColor === 'green') {
                return
            } 

            if (oldColor === 'yellow' && color !== 'green') {
                return
            }

            elem.style.backgroundColor = color
            break
        }
    }
}

// RESET GAME FUNCTION

function resetGame() {
    guessesRemaining = NUMBER_OF_GUESSES;
    currentGuess = [];
    nextLetter = 0;

    rightGuessString = activeWords[
        Math.floor(Math.random() * activeWords.length)
    ];

    document.getElementById("game-board").innerHTML = "";

    for (const button of document.getElementsByClassName("keyboard-button")) {
        button.style.backgroundColor = "";
    }

    toastr.clear();

    initBoard();
}

document.getElementById("category").addEventListener("change", (e) => {
    let selectedCategory = e.target.value;

    activeWords = categories[selectedCategory].map(word => word.toLowerCase().trim());

    console.log("Category changed to:", selectedCategory);
    console.log("New word list:", activeWords);

    resetGame();

    e.target.blur();
});


document.getElementById("keyboard-cont").addEventListener("click", (e) => {
    const target = e.target

    if (!target.classList.contains("keyboard-button")) {
        return
    }
    let key = target.textContent

    if (key === "Del") {
        key = "Backspace"
    } 

    document.dispatchEvent(new KeyboardEvent("keyup", {'key': key}))
})