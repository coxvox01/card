(() => {
  const card = document.querySelector(".card");
  const pupils = document.querySelectorAll(".pupil");
  const toast = document.querySelector(".toast");
  const saveButton = document.querySelector("#save-contact");
  const contacts = document.querySelectorAll(".contact");

  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const originals = new WeakMap();
  const flashTimers = new WeakMap();
  let toastTimer = 0;
  let saveTimer = 0;
  let saveLabel = "";

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.classList.remove("show");
    }, 1800);
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const field = document.createElement("textarea");
      field.value = text;
      field.setAttribute("readonly", "");
      field.style.position = "fixed";
      field.style.left = "-999px";
      document.body.appendChild(field);
      field.select();
      const copied = document.execCommand("copy");
      field.remove();
      return copied;
    }
  }

  function flash(button, doneText) {
    const value = button.querySelector(".contact-value");
    if (!originals.has(value)) originals.set(value, value.textContent);
    value.textContent = doneText;
    button.classList.add("is-done");
    window.clearTimeout(flashTimers.get(button));
    flashTimers.set(
      button,
      window.setTimeout(() => {
        value.textContent = originals.get(value);
        button.classList.remove("is-done");
      }, 1400)
    );
  }

  contacts.forEach((button) => {
    button.addEventListener("click", async () => {
      const copied = await copyText(button.dataset.copy);
      if (!copied) {
        showToast("복사하지 못했어요. 주소를 길게 눌러 선택해 주세요.");
        return;
      }
      flash(button, "복사됨");
      showToast(button.dataset.toast);
    });
  });

  function downloadVCard() {
    const cardData = [
      "BEGIN:VCARD",
      "VERSION:3.0",
      "N;CHARSET=UTF-8:김;태헌;;;",
      "FN;CHARSET=UTF-8:김태헌",
      "ORG;CHARSET=UTF-8:SideOnAI",
      "TITLE;CHARSET=UTF-8:대표",
      "EMAIL;TYPE=INTERNET:th@sideonai.com",
      "TEL;TYPE=CELL:010-1111-1111",
      "URL;TYPE=LinkedIn:https://www.linkedin.com/",
      "URL;TYPE=YouTube:https://www.youtube.com/@ai-study",
      "NOTE;CHARSET=UTF-8:AI와 함께 놀고 있습니다. 같이 노실 분?",
      "END:VCARD",
    ].join("\r\n");

    const blob = new Blob([cardData], { type: "text/vcard;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "김태헌.vcf";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  saveButton.addEventListener("click", () => {
    downloadVCard();
    if (!saveLabel) saveLabel = saveButton.innerHTML;
    saveButton.classList.add("is-done");
    saveButton.textContent = "저장했어요";
    showToast("연락처 파일을 내려받았어요");
    window.clearTimeout(saveTimer);
    saveTimer = window.setTimeout(() => {
      saveButton.classList.remove("is-done");
      saveButton.innerHTML = saveLabel;
    }, 1400);
  });

  if (!finePointer || reduceMotion) return;

  card.addEventListener("pointermove", (event) => {
    const rect = card.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    const rotateX = (0.5 - py) * 8;
    const rotateY = (px - 0.5) * 10;

    card.classList.add("is-tilting");
    card.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    card.style.setProperty("--mx", `${px * 100}%`);
    card.style.setProperty("--my", `${py * 100}%`);

    const shiftX = (px - 0.5) * 6;
    const shiftY = (py - 0.5) * 5;
    pupils.forEach((pupil) => {
      pupil.setAttribute("transform", `translate(${shiftX} ${shiftY})`);
    });
  });

  card.addEventListener("pointerleave", () => {
    card.classList.remove("is-tilting");
    card.style.transform = "rotateX(0deg) rotateY(0deg)";
    card.style.setProperty("--mx", "50%");
    card.style.setProperty("--my", "0%");
    pupils.forEach((pupil) => {
      pupil.removeAttribute("transform");
    });
  });
})();
