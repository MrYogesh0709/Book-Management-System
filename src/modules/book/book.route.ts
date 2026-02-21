import { Router } from "express";
import { getBooks, migrateBooks, seedBooks } from "./book.controller.js";
import { REQUEST_TARGET, validate } from "../../middlewares/validate.middleware.js";
import { getBooksQuerySchema } from "./book.validation.js";

const router = Router();

router.post("/seed", seedBooks);

router.post("/migrate", migrateBooks);

router.get("/", validate(getBooksQuerySchema, REQUEST_TARGET.QUERY), getBooks);

export default router;
