
const UpdateCountBotErrorsService = async ({ ticket, clearErrors
}) => {

  let contact = ticket.contact
  let countErrorsBot = contact.countErrorsBot + 1
  if (clearErrors) {
    countErrorsBot = -1
  }
  if (contact) {
    contact.update({ countErrorsBot });
  }
  return contact;
};

export default UpdateCountBotErrorsService;
