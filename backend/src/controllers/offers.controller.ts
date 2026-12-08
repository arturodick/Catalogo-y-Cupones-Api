import type { Request, Response } from "express";
import { Offer } from "../models/index.ts";
import { generateSixDigitCode } from "../utils/generateCode.util.ts";

export class OfferController {
  public async createOffer(req: Request, res: Response) {
    try {
      const { name, discountPercentage } = req.body;

      // Validar que name sea string y no venga vacio al quitar espacios
      if (typeof name !== "string") {
        return res.status(400).json({ message: "El nombre es obligatorio" });
      }
      const cleanName = name.trim();
      if (cleanName.length < 1 || cleanName.length > 255) {
        return res.status(400).json({ message: "El nombre debe tener entre 1 y 255 caracteres" });
      }

      // Validar que discountPercentage sea entero entre 1 y 100
      if (
        typeof discountPercentage !== "number" ||
        !Number.isInteger(discountPercentage) ||
        discountPercentage < 1 ||
        discountPercentage > 100
      ) {
        return res.status(400).json({ message: "El porcentaje debe ser un entero entre 1 y 100" });
      }

      // Reintentar hasta 5 veces si llega a chocar el codigo de 6 digitos
      for (let i = 0; i < 5; i++) {
        try {
          const code = generateSixDigitCode();
          const newOffer = await Offer.create({
            name: cleanName,
            code,
            discountPercentage,
            isUsed: false,
          });

          return res.status(201).json(newOffer);
        } catch (err: any) {
          if (err.name === "SequelizeUniqueConstraintError") {
            continue;
          }
          throw err;
        }
      }

      return res.status(500).json({ message: "No se pudo generar un codigo unico" });
    } catch (error) {
      console.log(error);
      return res.status(500).json({ message: "internal server error" });
    }
  }

  public async getOffers(req: Request, res: Response) {
    try {
      const offers = await Offer.findAll({
        where: { isUsed: false },
        attributes: ["id", "name", "code", "discountPercentage", "isUsed"],
      });

      return res.status(200).json(offers);
    } catch (error) {
      console.log(error);
      return res.status(500).json({ message: "internal server error" });
    }
  }
}