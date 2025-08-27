import Ticket from "../models/Ticket";
const SetTicketFirstHumanInteraction = async (ticket: Ticket): Promise<void> => {
  if(!ticket.firstHumanInteraction){
    await ticket.update({ firstHumanInteraction: new Date() })
  }
};
export default SetTicketFirstHumanInteraction;
