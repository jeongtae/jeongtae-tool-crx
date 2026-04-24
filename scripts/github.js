const REVIEWERS = ["arclien", "bobyunki", "datalater", "Nagle-Hyeokjae"];

(async function main() {
  const ctx = githubContext;
  const features = await _featureSettingsPromise;

  function run() {
    ctx.cleanup();

    if (!ctx.isGitHubPage()) return;

    ctx.injectStyles();

    if (features.githubAutoRefresh !== false) ctx.addAutoRefreshEvent();
    if (features.githubNotificationFilters !== false) ctx.addNotificationFilters();
    if (features.githubCommentShortcut !== false) {
      ctx.addCommentShortcutsInIssue();
      ctx.addCommentShortcutsInPr();
    }
    if (features.githubShortcut !== false) ctx.addShortcutsInPr();
    if (features.githubPrCommitAutoEmbed !== false) ctx.addPrCommitLinksAutoEmbed();

    addEventListener("keydown", (e) => {
      if (
        !(e.metaKey && e.shiftKey && e.altKey && e.code === "KeyC") ||
        (!/^\/grepp\/[^/]+\/pull\/\d+$/.test(location.pathname) &&
          !/^\/grepp\/[^/]+\/compare\/[^/]+$/.test(location.pathname))
      ) {
        return;
      }

      e.preventDefault();

      navigator.clipboard.writeText(
        Array.from(
          document.querySelectorAll(
            '.Link--primary[href*="/commit/"],.Link--secondary[href*="/commits/"][title]',
          ),
        )
          .filter((el) => !el.textContent.startsWith("Merge branch"))
          .map((el, idx) => `${idx + 1}. **[${el.textContent}](${el.href})**`)
          .join("\n\n    .\n\n"),
      );

      alert("커밋 링크 복사완료");
    });

    addEventListener("keydown", async (e) => {
      if (
        !(e.metaKey && e.shiftKey && e.altKey && e.code === "KeyX") ||
        !/^\/grepp\/[^/]+\/compare\/[^/]+$/.test(location.pathname) ||
        !confirm("풀 리퀘스트 템플릿을 채우시겠습니까?")
      ) {
        return;
      }

      e.preventDefault();

      const ticketNumber = location.pathname.match(/(?<=(\.\.\.|compare\/))\w+-\d+/)[0];

      // PR 제목 바꾸기
      const titleInput = document.querySelector(".discussion-topic-header input");
      titleInput.value = titleInput.value.replace(/^[A-Z][a-z]{2,} \d+/, `[${ticketNumber}]`);

      // Reviewers 열기
      document.querySelector('#reviewers-select-menu [role="button"]').click();
      await new Promise((resolve) => setTimeout(resolve, 2000));

      // 리뷰어 모두 선택
      Array.from(document.querySelectorAll('#reviewers-select-menu [role="menuitemcheckbox"]'))
        .filter((el) => REVIEWERS.includes(el.querySelector(".js-username").textContent))
        .forEach((el) => {
          el.click();
        });

      // 어사이니 선택
      document.querySelector(".js-issue-assign-self")?.click();
    });
  }

  run();

  ctx.observeUrlChange(run);
})(githubContext);
