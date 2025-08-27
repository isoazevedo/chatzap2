import Message from "../../models/Message"

const ShowMessageService = async (messageId: string) => {
    const message = await Message.findByPk(messageId)
    return message
}

export default ShowMessageService