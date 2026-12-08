import { Router } from "express";
import { OfferController } from "../controllers/offers.controller.ts";

export class OfferRoutes {
  static get router(): Router {
    const router = Router();
    const offerController = new OfferController();

    router.post("/", offerController.createOffer);
    router.get("/", offerController.getOffers);

    return router;
  }
}