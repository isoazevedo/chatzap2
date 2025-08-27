import CheckContactOpenTicketsReturnIdRecent from "../../helpers/CheckContactOpenTicketsReturnIdRecent";

export const UpdateTicketStatus = async ({schedule}): Promise<void> => {
  setTimeout(async  ()  => {
    const ticketRecent = await CheckContactOpenTicketsReturnIdRecent(schedule.contactId)
/*     if(ticketRecent){
      ticketRecent.destroy()

    } */
    await schedule.update({
      status: "ENVIADA",
      sentAt: new Date(),

    });
    
  }, 1000);
  };