import { Router } from "express";
import * as blogController from "./blog.controller.js";
import { verifyWebAdmin } from "../../middlewares/adminAuth.middleware.js";
import { validateRequest } from "../../middlewares/validate.middleware.js";
import {
  createBlogPostSchema,
  updateBlogPostSchema,
} from "./blog.validation.js";

const router = Router();

router.get("/", blogController.listPosts);
router.get("/:slug", blogController.getSinglePost);
router.post("/", verifyWebAdmin, validateRequest(createBlogPostSchema), blogController.createPost);
router.patch("/:id", verifyWebAdmin, validateRequest(updateBlogPostSchema), blogController.updatePost);
router.delete("/:id", verifyWebAdmin, blogController.deletePost);

export default router;
