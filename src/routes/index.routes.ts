import { Router } from "express";
import bookRoutes from "../modules/book/book.route.js";

const router = Router();

router.use("/books", bookRoutes);

export default router;
