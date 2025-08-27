import React, { useContext } from "react";

import { AuthContext } from "../../context/Auth/AuthContext";
import { Button, makeStyles, Tooltip } from "@material-ui/core";
import toastError from "../../errors/toastError";
import api from "../../services/api";
import { useHistory } from "react-router-dom";

const useStyles = makeStyles(theme => ({
	queueSelect: {
		alignSelf: "center",
		marginRight: "auto",
		marginLeft: "auto",
		padding: 6,
		maxHeight: 20,
		minHeight: 16,
		borderRadius: 8,
		color: "#E1E1E1",
		border: 'solid 2px',
		"&:hover": {
			cursor: "pointer",
			maxHeight: 35,
			minHeight: 35,
			fontSize: 14,
		},


	},
	textAceitar: {
		"&:hover": {
			fontSize: 14
		}
	},

}));



const TicketAccepttByQueue = (props) => {

	const history = useHistory();
	const handleAcceptTicket = async (ticketId, ticketUuid, queueId, userId) => {



		console.log("ticket", ticketId, "userid", userId)

		try {
			await api.put(`/tickets/${ticketId}`, {
				status: "open",
				userId,
				queueId
			});
		} catch (err) {

			toastError(err);
		}

		history.push(`/tickets/${ticketUuid}`);
	};





	const classes = useStyles();

	const { user } = useContext(AuthContext);
	if (!user?.queues.length) {
		return (
			<h5 className={classes.red}>ERRO Para realizar atendimentos este usuário precisa pertencer a uma fila de atendimento</h5>
		)
	} else {
		return (
			!props.ticketQueue ? (
				user.queues?.map(queue => (
					<Tooltip key={`q${queue.id}`} title={`Aceitar na fila ${queue.name}`} placement="top-start">
						<Button
							onClick={() => { handleAcceptTicket(props.ticketId, props.ticketUuid, queue.id, user?.id) }}
							className={classes.queueSelect + " btnQueueAccept"}
							style={{
								backgroundColor: queue.color, minWidth: 18, fontSize: 12 - user?.queues.length
							}}




						>
							<div className={classes.textAceitar} >Aceitar</div>
						</Button>
					</Tooltip>
				))
			) : <Tooltip title={`Aceitar na fila ${props?.ticketQueue?.name}`} placement="top-start">
				<Button
					onClick={() => { handleAcceptTicket(props?.ticketId, props.ticketUuid, props.ticketQueue.id, user?.id) }}
					className={classes.queueSelect + " btnQueueAccept"} 
					style={{ backgroundColor: props.ticketQueue.color, minWidth: 18, fontSize: 12 }}>Aceitar
				</Button>
			</Tooltip>


		)


	}



};
export default TicketAccepttByQueue;