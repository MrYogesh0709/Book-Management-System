import { AsyncLocalStorage } from "node:async_hooks";

type Store = {
  reqId: string;
};

const requestContext = new AsyncLocalStorage<Store>();

export { requestContext };
