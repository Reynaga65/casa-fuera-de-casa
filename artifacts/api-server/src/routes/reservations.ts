import { Router, type IRouter } from "express";
import { CreateReservationBody, CreateReservationResponse } from "@workspace/api-zod";
import { db, reservationRequestsTable } from "@workspace/db";

const router: IRouter = Router();

function todayInGuadalajara(): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Mexico_City",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const part = (type: string) => parts.find((item) => item.type === type)?.value;
  return `${part("year")}-${part("month")}-${part("day")}`;
}

router.post("/reservations", async (req, res): Promise<void> => {
  const parsed = CreateReservationBody.safeParse(req.body);
  if (!parsed.success) {
    req.log.warn({ errors: parsed.error.issues.length }, "Invalid reservation request");
    res.status(400).json({ error: "Revisa los datos del formulario e inténtalo de nuevo." });
    return;
  }

  const name = parsed.data.name.trim();
  if (name.length < 2) {
    res.status(400).json({ error: "Escribe tu nombre completo." });
    return;
  }

  const reservationDate = parsed.data.reservationDate.toISOString().slice(0, 10);
  if (reservationDate < todayInGuadalajara()) {
    res.status(400).json({ error: "La fecha de reservación no puede ser anterior a hoy." });
    return;
  }

  const [savedReservation] = await db
    .insert(reservationRequestsTable)
    .values({
      name,
      email: parsed.data.email.trim().toLowerCase(),
      phone: parsed.data.phone.trim(),
      reservationDate,
      message: parsed.data.message?.trim() ?? "",
    })
    .returning({
      id: reservationRequestsTable.id,
      receivedAt: reservationRequestsTable.createdAt,
    });

  const response = CreateReservationResponse.parse({
    id: savedReservation.id,
    receivedAt: savedReservation.receivedAt.toISOString(),
  });

  req.log.info({ reservationId: response.id }, "Reservation request stored");
  res.status(201).json(response);
});

export default router;
