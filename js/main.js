const $ = (selector) => document.querySelector(selector);
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Menu mobile ---------- */
const menuButton = $('.menu-btn');
const nav = $('.nav');
function setMenu(open) {
  nav.classList.toggle('is-open', open);
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.textContent = open ? 'Đóng' : 'Menu';
}
menuButton.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
nav.addEventListener('click', (e) => e.target.closest('a') && setMenu(false));
addEventListener('keydown', (e) => e.key === 'Escape' && setMenu(false));

/* ---------- Vòng quay ---------- */
const spinButton = $('#spin');
if (spinButton) {
  // Thứ tự khớp với các biểu tượng trên vòng quay
  const ideas = [
    '🎬 Xem một bộ phim bạn đã để dành lâu rồi.',
    '🎵 Bật một playlist mới và thư giãn.',
    '🎮 Làm một ván lật hình ngay bên dưới.',
    '😂 Xem vài clip vui cho đỡ căng.',
    '🍿 Chuẩn bị đồ ăn vặt, mở tiệc phim tại nhà.',
    '🎤 Hát một bài thật to, không cần hay.',
    '🧩 Giải một câu đố hoặc ghép hình.',
    '📸 Ra ngoài chụp một tấm ảnh đẹp.',
  ];
  const wheel = $('#wheel');
  let angle = 0;

  spinButton.addEventListener('click', () => {
    const pick = Math.floor(Math.random() * ideas.length);
    // Đưa tâm ô được chọn lên đúng kim ở đỉnh
    const target = 360 - (pick * 45 + 22.5);
    angle += 360 * 5 + ((target - (angle % 360) + 360) % 360);
    wheel.style.transform = `rotate(${angle}deg)`;
    spinButton.disabled = true;
    $('#result').textContent = 'Đang quay…';
    setTimeout(() => {
      $('#result').textContent = ideas[pick];
      spinButton.disabled = false;
    }, reduceMotion ? 0 : 4000);
  });
}

/* ---------- Mini game: Lật hình ghép cặp ---------- */
const board = $('#board');
if (board) {
  const icons = ['🎬', '🎵', '🎮', '😂', '🍿', '🎤', '🧩', '📸'];
  // localStorage có thể bị chặn (chế độ riêng tư) nên bọc try/catch
  const storage = {
    get() { try { return Number(localStorage.getItem('qvd-best')) || 0; } catch { return 0; } },
    set(value) { try { localStorage.setItem('qvd-best', value); } catch { /* bỏ qua */ } },
  };
  let best = storage.get();
  let opened = [];
  let moves = 0;
  let pairs = 0;
  let hideTimer;

  const shuffle = (list) => {
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  };

  function setCell(cell, open) {
    cell.classList.toggle('is-open', open);
    cell.textContent = open ? cell.dataset.icon : '';
    cell.setAttribute('aria-label', open ? `Ô ${cell.dataset.index}: ${cell.dataset.icon}` : `Ô ${cell.dataset.index}, đang úp`);
  }

  function hideOpened() {
    clearTimeout(hideTimer);
    opened.forEach((cell) => setCell(cell, false));
    opened = [];
  }

  function update() {
    $('#moves').textContent = moves;
    $('#pairs').textContent = pairs;
    $('#best').textContent = best || '–';
  }

  function flip(cell) {
    if (opened.length === 2) hideOpened();
    if (cell.classList.contains('is-open')) return;
    setCell(cell, true);
    opened.push(cell);
    if (opened.length < 2) return;

    moves++;
    const [first, second] = opened;
    if (first.dataset.icon === second.dataset.icon) {
      first.classList.add('is-done');
      second.classList.add('is-done');
      opened = [];
      pairs++;
      if (pairs === icons.length) {
        const isRecord = !best || moves < best;
        if (isRecord) {
          best = moves;
          storage.set(best);
        }
        $('#status').textContent = isRecord ? `🏆 Kỷ lục mới: ${moves} lượt!` : `Xong! Bạn dùng ${moves} lượt.`;
      } else {
        $('#status').textContent = 'Trúng cặp rồi!';
      }
    } else {
      $('#status').textContent = 'Chưa khớp, nhớ vị trí nhé.';
      hideTimer = setTimeout(hideOpened, 900);
    }
    update();
  }

  function newGame() {
    clearTimeout(hideTimer);
    opened = [];
    moves = 0;
    pairs = 0;
    board.replaceChildren(...shuffle([...icons, ...icons]).map((icon, i) => {
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = 'cell';
      cell.dataset.icon = icon;
      cell.dataset.index = i + 1;
      setCell(cell, false);
      cell.addEventListener('click', () => flip(cell));
      return cell;
    }));
    $('#status').textContent = 'Chạm một ô để bắt đầu.';
    update();
  }

  $('#restart').addEventListener('click', newGame);
  newGame();
}

/* ---------- Sao chép email ---------- */
document.querySelectorAll('button[data-copy]').forEach((button) => {
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(button.dataset.copy);
      button.textContent = 'Đã sao chép ✓';
    } catch {
      button.textContent = 'Không sao chép được';
    }
    setTimeout(() => { button.textContent = 'Sao chép'; }, 2000);
  });
});

/* ---------- Form liên hệ: mở ứng dụng email ---------- */
$('#contact-form')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const data = new FormData(e.target);
  const subject = encodeURIComponent(data.get('subject'));
  const body = encodeURIComponent(`${data.get('message')}\n\n${data.get('name')}`);
  location.href = `mailto:mpbpo26@gmail.com?subject=${subject}&body=${body}`;
});

$('#year').textContent = new Date().getFullYear();
