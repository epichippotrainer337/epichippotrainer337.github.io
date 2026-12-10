(function () {
  var trail = document.querySelector("[data-trail]");
  if (!trail) {
    return;
  }

  var buttons = Array.prototype.slice.call(trail.querySelectorAll("[data-stop]"));
  var status = trail.querySelector("[data-trail-status]");
  var resetButton = trail.querySelector("[data-trail-reset]");
  var storageNote = trail.querySelector("[data-storage-note]");
  var storageKey = trail.getAttribute("data-storage-key") || "mm-portfolio-fact-trail";
  var total = buttons.length;
  var opened = new Set(loadOpened());

  function knownIds() {
    var ids = {};
    buttons.forEach(function (button) {
      ids[button.getAttribute("data-stop")] = true;
    });
    return ids;
  }

  function markStorageUnavailable() {
    if (storageNote) {
      storageNote.textContent = "Progress could not be saved in this browser. It lasts until you leave this page or reset the trail.";
    }
  }

  function loadOpened() {
    try {
      var raw = localStorage.getItem(storageKey);
      if (!raw) {
        return [];
      }
      var parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        return [];
      }
      var ids = knownIds();
      return parsed.filter(function (id) {
        return typeof id === "string" && ids[id];
      });
    } catch (error) {
      markStorageUnavailable();
      return [];
    }
  }

  function persist() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(Array.from(opened)));
    } catch (error) {
      markStorageUnavailable();
    }
  }

  function factFor(button) {
    var id = button.getAttribute("aria-controls");
    return id ? document.getElementById(id) : null;
  }

  function progressMessage(count) {
    if (count === total && total > 0) {
      return total + " of " + total + " stops open. Trail complete.";
    }
    return count + " of " + total + " stops open.";
  }

  function render(message) {
    var count = opened.size;
    buttons.forEach(function (button) {
      var isOpen = opened.has(button.getAttribute("data-stop"));
      var fact = factFor(button);
      button.setAttribute("aria-expanded", isOpen ? "true" : "false");
      button.classList.toggle("is-open", isOpen);
      if (fact) {
        fact.hidden = !isOpen;
      }
    });
    trail.classList.toggle("is-complete", count === total && total > 0);
    trail.style.setProperty("--open-count", String(count));
    trail.style.setProperty("--stop-count", String(total));
    if (status && message) {
      status.textContent = message;
    }
  }

  buttons.forEach(function (button) {
    button.addEventListener("click", function () {
      var id = button.getAttribute("data-stop");
      if (!id || opened.has(id)) {
        return;
      }
      opened.add(id);
      persist();
      render(progressMessage(opened.size));
    });
  });

  if (resetButton) {
    resetButton.addEventListener("click", function () {
      opened.clear();
      persist();
      render("Trail reset. 0 of " + total + " stops open.");
    });
  }

  render(progressMessage(opened.size));
  if (status) {
    status.setAttribute("aria-live", "polite");
  }
})();
