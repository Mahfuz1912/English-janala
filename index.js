function pronounceWord(word) {
  if (!word) return;

  // আগের speech বন্ধ করবে
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(word);

  utterance.lang = "en-US"; // Standard English
  utterance.rate = 0.9;    // একটু ধীরে (learning-friendly)
  utterance.pitch = 1;     // Normal pitch
  utterance.volume = 1;    // Full volume

  window.speechSynthesis.speak(utterance);
}


const loadlessons = () => {
  fetch("https://openapi.programming-hero.com/api/levels/all")
    .then((res) => res.json())
    .then((data) => displayLessons(data.data));
};

const loadVocabulary = (level_no) => {
  fetch(`https://openapi.programming-hero.com/api/level/${level_no}`)
    .then((res) => res.json())
    .then((data) => displayVocabulary(data.data));
};

const displayVocabulary = (vocabulary) => {
  const vocabularyContainer = document.getElementById("vocabulary-container");
  vocabularyContainer.innerHTML = "";

  // Empty state
  if (!vocabulary || vocabulary.length === 0) {
    vocabularyContainer.className =
      "flex flex-col items-center justify-center text-center py-20 gap-4 bg-base-200 rounded-2xl";

    vocabularyContainer.innerHTML = `
      <i class="fa-solid fa-triangle-exclamation text-5xl text-warning"></i>
      <p class="bangla-font text-xl font-semibold">
        এই Lesson-এ এখনো কোনো Vocabulary যুক্ত করা হয়নি
      </p>
      <p class="bangla-font text-lg opacity-70">
        অনুগ্রহ করে পরের Lesson নির্বাচন করুন
      </p>
    `;
    return;
  }

  // Grid layout
  vocabularyContainer.className =
    "bg-base-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 p-6 sm:p-8 rounded-2xl";

  vocabulary.forEach((item) => {
    const card = document.createElement("div");
    card.className =
      "card bg-base-100 shadow-md hover:shadow-xl hover:-translate-y-1 transition-all";

    card.innerHTML = `
      <div class="card-body space-y-4">
        <h3 class="text-2xl font-bold">${item.word}</h3>

        <p class="text-sm font-semibold opacity-70">
          Meaning / Pronunciation
        </p>

        <p class="bangla-font text-xl text-primary">
          “ ${item.meaning || "অর্থ পাওয়া যায়নি"} / ${item.pronunciation || "উচ্চারণ পাওয়া যায়নি"} ”
        </p>

        <div class="card-actions justify-between">
          <button
            class="btn btn-sm btn-outline btn-info btn-circle"
            title="More information"
            onclick='openmodalForVocabulary(${item.id})'
          >
            <i class="fa-solid fa-circle-info"></i>
          </button>

          <button
            class="btn btn-sm btn-outline btn-success btn-circle"
            title="Pronounce"
            onclick="pronounceWord('${item.word}')"
          >
            <i class="fa-solid fa-volume-high"></i>
          </button>
        </div>
      </div>
    `;
    vocabularyContainer.appendChild(card);
  });
};

const openmodalForVocabulary = async (id) => {
  try {
    const res = await fetch(
      `https://openapi.programming-hero.com/api/word/${id}`,
    );
    const result = await res.json();

    const data = result.data;

    // set modal data
    document.getElementById("modalWord").innerText =
      `${data.word} (${data.partsOfSpeech})`;

    document.getElementById("modalPronunciation").innerText =
      data.pronunciation;

    document.getElementById("modalMeaning").innerText = data.meaning;

    document.getElementById("modalSentence").innerText = data.sentence;

    // synonyms
    const synonymBox = document.getElementById("modalSynonyms");
    synonymBox.innerHTML = "";
    data.synonyms.forEach((syn) => {
      synonymBox.innerHTML += `
        <span class="px-3 py-1 bg-info/10 text-info rounded-full text-sm">
          ${syn}
        </span>
      `;
    });

    // show modal
    document.getElementById("vocabModal").classList.remove("hidden");
    document.getElementById("vocabModal").classList.add("flex");
  } catch (error) {
    console.error("Error fetching vocabulary:", error);
  }
};

const closeVocabularyModal = () => {
  document.getElementById("vocabModal").classList.add("hidden");
  // Stop any ongoing speech when modal is closed
  window.speechSynthesis.cancel();
};

const displayLessons = (lessons) => {
  for (let lesson of lessons) {
    const lessonBtn = document.createElement("div");
    lessonBtn.innerHTML = `
                    <button class="btn custom-btn" onclick="loadVocabulary(${lesson.level_no})">
                    <i class="fa-solid fa-book-open"></i> Lesson-${lesson.level_no}
                    </button>`;

    document.getElementById("category-container").appendChild(lessonBtn);
  }
};

document.getElementById("search-btn").addEventListener("click", () => {
  const searchInput = document.getElementById("search-input").value.trim();
  console.log("Search for:", searchInput);
  fetch("https://openapi.programming-hero.com/api/words/all")
    .then((res) => res.json())
    .then((data) => {
      const allWords = data.data;
      const matchedWord = allWords.filter((word) =>
        word.word.toLowerCase().includes(searchInput.toLowerCase()),
      );
      displayVocabulary(matchedWord);
    });
});

loadlessons();




