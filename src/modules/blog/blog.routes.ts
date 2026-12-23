import { Router } from "express";
import * as blogController from "./blog.controller.js";
import { validateRequest } from "../../middlewares/validate.middleware.js";
import {
  createBlogPostSchema,
  updateBlogPostSchema,
} from "./blog.validation.js";

const router = Router();

router.get("/", blogController.listPosts);
router.get("/:slug", blogController.getSinglePost);
router.post("/", validateRequest(createBlogPostSchema), blogController.createPost);
router.patch("/:id", validateRequest(updateBlogPostSchema), blogController.updatePost);
router.delete("/:id", blogController.deletePost);

export default router;
