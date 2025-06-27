document.getElementById("saveBtn").addEventListener("click", () => {
  const label = document.getElementById("meetLabel").value;
  const fullUrl = document.getElementById("meetCode").value;

  if (!label || !fullUrl) {
    alert("Please fill both fields!");
    return;
  }

  chrome.storage.local.get({ meets: [] }, (data) => {
    const updated = [...data.meets, { label, url: fullUrl }];
    chrome.storage.local.set({ meets: updated }, () => {
      window.close();
    });

    chrome.tabs.query(
      { active: true, currentWindow: true },
      (tabs) => {
        chrome.scripting.executeScript({
          target: { tabId: tabs[0].id },
          func: injectMeetElement,
          args: [label, fullUrl],
        });
      }
    );
  });
});

function injectMeetElement(label, url) {
  (function () {
    const elementId = `pin-meet-element-${label
      .split(" ")
      .join("-")}`;

    if (document.getElementById(elementId)) {
      console.log(
        "Meet pin: Element already exists, skipping injection."
      );
      return;
    }

    const newElement = document.createElement("div");
    newElement.id = elementId;
    newElement.style.cssText = `
		outline: 1px solid transparent;
		box-shadow: 0 1px 2px 0 rgba(60, 64, 67, .3), 0 2px 6px 2px rgba(60, 64, 67, .15);
		border-radius: 8px;
		margin-bottom: .5rem;
		padding: 1rem;
		display: flex;
		justify-content: space-between;
		align-items: center;
	`;

    newElement.innerHTML = `
		<a href="${url}" target="_blank" style="text-decoration: none; color: inherit;">
			<p style="margin: 0; display: flex; align-items: center; column-gap: 0.5rem;">
				<i class="quRWN-Bz112c google-symbols notranslate" aria-hidden="true">video_call</i>	
				Meet with <b>${label}</b>
			</p>
		</a>
		<button 
			style="
				color: black;
				border: none;
				border-radius: 4px;
				padding: 4px 8px;
				cursor: pointer;
				font-weight: 500;
				background: none;
				border: 1px solid #ebebeb;
			">
		Delete
		</button>
		`;

    const deleteBtn = newElement.querySelector("button");
    deleteBtn.addEventListener("click", () => {
      chrome.storage.local.get({ meets: [] }, (result) => {
        const updatedMeets = result.meets.filter(
          (meet) => meet.label !== label
        );
        chrome.storage.local.set({ meets: updatedMeets }, () => {
          const elem = document.getElementById(elementId);
          if (elem) elem.remove();
        });
      });
    });

    const mainContentContainer = document.querySelector(".VdLOD");

    if (mainContentContainer) {
      mainContentContainer.parentNode.insertBefore(
        newElement,
        mainContentContainer
      );
    }
  })();
}
