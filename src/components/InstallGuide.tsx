import { useEffect, useState } from "react";

const HIDE_KEY = "the-anh:hide-install";

type PromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

function isStandalone() {
  return window.matchMedia("(display-mode: standalone)").matches || Boolean((navigator as Navigator & { standalone?: boolean }).standalone);
}

export function InstallGuide() {
  const [hidden, setHidden] = useState(() => localStorage.getItem(HIDE_KEY) === "1" || isStandalone());
  const [deferred, setDeferred] = useState<PromptEvent | null>(null);
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const android = /android/i.test(navigator.userAgent);

  useEffect(() => {
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setDeferred(event as PromptEvent);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  if (hidden) return null;

  async function install() {
    if (!deferred) return;
    await deferred.prompt();
    setDeferred(null);
  }

  return (
    <section className="install-card">
      <h3>Cài ra màn hình điện thoại</h3>
      <p>Học như một ứng dụng, kể cả khi mất mạng. Không cần App Store.</p>
      {deferred && (
        <button className="primary" type="button" onClick={() => void install()}>
          Cài Thẻ Anh ngay
        </button>
      )}
      {ios ? (
        <ol>
          <li>Mở trang này bằng <strong>Safari</strong> (không dùng Chrome trên iPhone).</li>
          <li>Bấm nút <strong>Chia sẻ</strong> (ô vuông có mũi tên lên).</li>
          <li>Chọn <strong>Thêm vào Màn hình chính</strong>, rồi bấm Thêm.</li>
        </ol>
      ) : android ? (
        <ol>
          <li>Bấm menu <strong>⋮</strong> góc phải trên Chrome.</li>
          <li>Chọn <strong>Cài đặt ứng dụng</strong> hoặc <strong>Thêm vào màn hình chính</strong>.</li>
          <li>Bấm Cài đặt / Thêm.</li>
        </ol>
      ) : (
        <ol>
          <li>
            Trên điện thoại, mở đúng địa chỉ này trong <strong>Safari</strong> (iPhone) hoặc <strong>Chrome</strong>{" "}
            (Android).
          </li>
          <li>iPhone: Chia sẻ → Thêm vào Màn hình chính.</li>
          <li>Android: menu ⋮ → Cài đặt ứng dụng / Thêm vào màn hình chính.</li>
        </ol>
      )}
      <button
        className="ghost"
        type="button"
        onClick={() => {
          localStorage.setItem(HIDE_KEY, "1");
          setHidden(true);
        }}
      >
        Đã hiểu
      </button>
    </section>
  );
}
