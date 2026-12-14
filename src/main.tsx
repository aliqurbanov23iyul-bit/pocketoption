import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

import "./reference.css";
import { Admin, Access } from "./Access";
import { refresh, current } from "./session";
const root = createRoot(document.getElementById("root")!);
const admin = location.pathname === "/admin.html";
refresh()
  .then(() => {
    if (current.admin && !admin) location.replace("/admin.html");
    else
      root.render(
        current.admin ? <Admin /> : admin ? <Access admin /> : <App />,
      );
  })
  .catch((e) =>
    root.render(
      <Access
        admin={admin}
        initial={e.message === "Yenidən daxil olun" ? "" : e.message}
      />,
    ),
  );
