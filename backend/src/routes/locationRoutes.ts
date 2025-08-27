import { Router } from "express";
import { create, show, update, remove, list } from "../controllers/LocationController";

const locationRoutes = Router();

locationRoutes.post("/locations", create);
locationRoutes.get("/locations", list);
locationRoutes.get("/locations/:id", show);
locationRoutes.put("/locations/:id", update);
locationRoutes.delete("/locations/:id", remove);

export default locationRoutes;