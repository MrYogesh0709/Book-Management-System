import { Router } from "express";
import { getBookById, getBooks, migrateBooks, seedBooks } from "./book.controller.js";
import { REQUEST_TARGET, validate } from "../../middlewares/validate.middleware.js";
import { getBookByIdSchema, getBooksQuerySchema } from "./book.validation.js";

const router = Router();

router.post("/seed", seedBooks);

router.post("/migrate", migrateBooks);

router.get("/", validate(getBooksQuerySchema, REQUEST_TARGET.QUERY), getBooks);

router.get("/:id", validate(getBookByIdSchema, REQUEST_TARGET.PARAMS), getBookById);

export default router;
