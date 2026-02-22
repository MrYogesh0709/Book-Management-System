import { AsyncLocalStorage } from "node:async_hooks";

interface Store {
  reqId: string;
  method: string;
  path: string;
}

const requestContext = new AsyncLocalStorage<Store>();

export { requestContext };
