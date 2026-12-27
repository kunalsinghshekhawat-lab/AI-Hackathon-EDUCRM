// Puts saved files back before the server code starts, so it finds its database and key.
import { files } from "./node-shims";
const saved = (globalThis as any).__educrmSaved;
if (saved) for (const [k, v] of saved.files) files.set(k, v);
files.set("data/educrm.db" + (saved ? "" : ".none"), "");
