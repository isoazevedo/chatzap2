import Classification from "../../models/Classification";
import ShowTicketService from "../TicketServices/ShowTicketService";
interface Request {
  description?: string;
  ticketId: number;
  categoryClId: number;
  subCategoryClId?: number;
}


const CreateService = async ({
  description,
  ticketId,
  categoryClId,
  subCategoryClId
}: Request) => {

  const ticket = await ShowTicketService(ticketId)

  try {
    const classification = await Classification.create({
      description,
      ticketId,
      categoryClassificationId: categoryClId,
      subCategoryClassificationId: subCategoryClId,
      contactId: ticket.contactId,
      queueId: ticket.queueId,
      whatsappId: ticket.whatsappId,
      userId: ticket.userId
    });
    classification.reload();
    return classification;
  } catch (error) {
    console.log("error>>>", error)
    throw new Error("Erro ao criar classificação");
  }
}

export default CreateService;
