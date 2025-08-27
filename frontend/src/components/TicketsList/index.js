import React, { useState, useEffect, useReducer, useContext } from "react";
import openSocket from "../../services/socket-io";
import { makeStyles } from "@material-ui/core/styles";
import { List, Paper, ListSubheader, Badge, Button, Typography, Box, CircularProgress } from "@mui/material/";
import { Refresh as RefreshIcon, Warning as WarningIcon } from "@material-ui/icons";
import TicketListItem from "../TicketListItem";
import TicketsListSkeleton from "../TicketsListSkeleton";
import useTickets from "../../hooks/useTickets";
import { i18n } from "../../translate/i18n";
import { AuthContext } from "../../context/Auth/AuthContext";

const useStyles = makeStyles((theme) => ({
	ticketsListWrapper: {
		position: "relative",
		display: "flex",
		height: "100%",
		flexDirection: "column",
		overflow: "hidden",
		borderTopRightRadius: 0,
		borderBottomRightRadius: 0,
	},

	ticketsList: {
		flex: 1,
		overflowY: "scroll",
		...theme.scrollbarStyles,
		borderTop: "2px solid rgba(0, 0, 0, 0.12)",
	},

	ticketsListHeader: {
		color: "rgb(67, 83, 105)",
		zIndex: 2,
		backgroundColor: "white",
		borderBottom: "1px solid rgba(0, 0, 0, 0.12)",
		display: "flex",
		alignItems: "center",
		justifyContent: "space-between",
	},
	ticketsListHeaderBadge: {
		marginLeft: 5,
	},

	ticketsCount: {
		fontWeight: "normal",
		color: "rgb(104, 121, 146)",
		marginLeft: "8px",
		fontSize: "14px",
	},

	noTicketsText: {
		textAlign: "center",
		color: "rgb(104, 121, 146)",
		fontSize: "14px",
		lineHeight: "1.4",
	},

	noTicketsTitle: {
		textAlign: "center",
		fontSize: "16px",
		fontWeight: "600",
		margin: "0px",
	},

	noTicketsDiv: {
		display: "flex",
		height: "100px",
		margin: 40,
		flexDirection: "column",
		alignItems: "center",
		justifyContent: "center",
	},

	// Novos estilos para estados de erro e retry
	errorContainer: {
		display: "flex",
		flexDirection: "column",
		alignItems: "center",
		justifyContent: "center",
		padding: theme.spacing(3),
		textAlign: "center",
		backgroundColor: "#fafafa",
		margin: theme.spacing(2),
		borderRadius: theme.spacing(1),
		border: "1px solid #e0e0e0",
	},

	errorIcon: {
		fontSize: 48,
		color: "#f57c00",
		marginBottom: theme.spacing(1),
	},

	errorTitle: {
		fontSize: "16px",
		fontWeight: "600",
		color: "#d32f2f",
		marginBottom: theme.spacing(1),
	},

	errorMessage: {
		fontSize: "14px",
		color: "#666",
		marginBottom: theme.spacing(2),
		maxWidth: "300px",
	},

	retryButton: {
		minWidth: "120px",
	},

	retryInfo: {
		display: "flex",
		alignItems: "center",
		justifyContent: "center",
		padding: theme.spacing(1),
		backgroundColor: "#fff3e0",
		borderRadius: theme.spacing(0.5),
		margin: theme.spacing(1, 2),
		fontSize: "12px",
		color: "#f57c00",
	},

	retrySpinner: {
		marginRight: theme.spacing(1),
	},
}));

const reducer = (state, action) => {
	if (action.type === "LOAD_TICKETS") {
		const newTickets = action.payload;
		newTickets.forEach((ticket) => {
			const ticketIndex = state.findIndex((t) => t.id === ticket.id);
			if (ticketIndex !== -1) {
				state[ticketIndex] = ticket;
				if (ticket.unreadMessages > 0) {
					state.unshift(state.splice(ticketIndex, 1)[0]);
				}
			} else {
				state.push(ticket);
			}
		});

		return [...state];
	}

	if (action.type === "RESET_UNREAD") {
		const ticketId = action.payload;

		const ticketIndex = state.findIndex((t) => t.id === ticketId);
		if (ticketIndex !== -1) {
			state[ticketIndex].unreadMessages = 0;
		}

		return [...state];
	}

	if (action.type === "UPDATE_TICKET") {
		const ticket = action.payload;

		const ticketIndex = state.findIndex((t) => t.id === ticket.id);
		if (ticketIndex !== -1) {
			state[ticketIndex] = ticket;
		} else {
			state.unshift(ticket);
		}

		return [...state];
	}

	if (action.type === "UPDATE_TICKET_UNREAD_MESSAGES") {
		const ticket = action.payload;

		const ticketIndex = state.findIndex((t) => t.id === ticket.id);
		if (ticketIndex !== -1) {
			state[ticketIndex] = ticket;
			state.unshift(state.splice(ticketIndex, 1)[0]);
		} else {
			state.unshift(ticket);
		}

		return [...state];
	}

	if (action.type === "UPDATE_TICKET_CONTACT") {
		const contact = action.payload;
		const ticketIndex = state.findIndex((t) => t.contactId === contact.id);
		if (ticketIndex !== -1) {
			state[ticketIndex].contact = contact;
		}
		return [...state];
	}

	if (action.type === "DELETE_TICKET") {
		const ticketId = action.payload;
		const ticketIndex = state.findIndex((t) => t.id === ticketId);
		if (ticketIndex !== -1) {
			state.splice(ticketIndex, 1);
		}

		return [...state];
	}

	if (action.type === "RESET") {
		return [];
	}
};

const TicketsList = (props) => {
	const {
		status,
		moreStatus,
		searchParam,
		showAll,
		isGroup,
		selectedQueueIds,
		updateCount,
		style,
		tags,
		tab,
		searchContactId,
		searchUserId,
		searchButtonPress,
		searchInitialDate,
		searchFinalDate,
		selectedUserIds
	} = props;
	const classes = useStyles();
	const [pageNumber, setPageNumber] = useState(1);
	const [ticketsList, dispatch] = useReducer(reducer, []);
	const [filteredTicketsList, setFilteredTickets] = useState([]);
	const { user } = useContext(AuthContext);
	const { profile, queues } = user;
	
	useEffect(() => {
		dispatch({ type: "RESET" });
		setPageNumber(1);
	}, [status, searchButtonPress, dispatch, showAll, selectedQueueIds, selectedUserIds, tags, isGroup]);

	// Usando os novos estados de erro do useTickets
	const { 
		tickets, 
		hasMore, 
		loading, 
		error, 
		retryCount, 
		retry, 
		isRetrying 
	} = useTickets({
		pageNumber,
		searchParam,
		tab,
		status,
		showAll,
		isGroup,
		searchContactId,
		searchUserId,
		tags: JSON.stringify(tags),
		queueIds: JSON.stringify(selectedQueueIds),
		searchInitialDate,
		searchFinalDate,
		selectedUserIds: JSON.stringify(selectedUserIds)
	});

	// Componente para mostrar estado de erro
	const ErrorState = () => (
		<div className={classes.errorContainer}>
			<WarningIcon className={classes.errorIcon} />
			<Typography className={classes.errorTitle}>
				{i18n.t("errors.generic") || "Erro ao carregar tickets"}
			</Typography>
			<Typography className={classes.errorMessage}>
				Não foi possível carregar os tickets. Verifique sua conexão e tente novamente.
			</Typography>
			<Button
				variant="contained"
				color="primary"
				startIcon={<RefreshIcon />}
				onClick={retry}
				className={classes.retryButton}
				disabled={isRetrying}
			>
				{isRetrying ? "Tentando..." : "Tentar Novamente"}
			</Button>
		</div>
	);

	// Componente para mostrar estado de retry
	const RetryState = () => (
		<Box className={classes.retryInfo}>
			<CircularProgress size={16} className={classes.retrySpinner} />
			<Typography variant="body2">
				Tentando reconectar... (tentativa {retryCount}/3)
			</Typography>
		</Box>
	);

	useEffect(() => {
		const queueIds = queues?.map((q) => q.id);

		let Tks = tickets;

		if (isGroup === true) {
			Tks = Tks.filter((g) => (g.isGroup === true));
		} else {
			Tks = Tks.filter((g) => (g.isGroup === false));
		}

		const Departamento = Tks.filter((D) => (D.queueIds));

		const filteredTickets = Tks.filter((t) => queueIds.indexOf(t.queueId) > -1);

		if (profile === "user" && Departamento == null) {
			dispatch({ type: "LOAD_TICKETS", payload: filteredTickets });
		} else {
			dispatch({ type: "LOAD_TICKETS", payload: Tks });
		}

	}, [tickets]);

	useEffect(() => {
		if(tab ==="search") return
		const socket = openSocket();
		const shouldUpdateTicket = (ticket) =>
			(!ticket.userId || ticket.userId === user?.id || selectedUserIds?.indexOf(ticket.userId) > -1 || ticket.status === "pending") &&
			(!ticket.queueId || selectedQueueIds.indexOf(ticket.queueId) > -1);
		const notBelongsToUserQueues = (ticket) =>
			ticket.queueId && selectedQueueIds.indexOf(ticket.queueId) === -1;
		socket.on("connect", () => {
			if (status) {
				socket.emit("joinTickets", status);
			} else {
				socket.emit("joinNotification");
			}
		});

		socket.on("ticket", (data) => {
			if (data.action === "updateUnread") {
				dispatch({
					type: "RESET_UNREAD",
					payload: data.ticketId,
				});
			}

			if (data.action === "update" && shouldUpdateTicket(data.ticket)) {
				dispatch({
					type: "UPDATE_TICKET",
					payload: data.ticket,
				});
			}

			if (data.action === "update" && notBelongsToUserQueues(data.ticket)) {
				dispatch({ type: "DELETE_TICKET", payload: data.ticket.id });
			}

			if (data.action === "delete") {
				dispatch({ type: "DELETE_TICKET", payload: data.ticketId });
			}
		});

		socket.on("appMessage", (data) => {
			let Tks = data.ticket;
			if (isGroup === Tks.isGroup) {

				if (data.action === "create" && shouldUpdateTicket(data.ticket)) {
					dispatch({
						type: "UPDATE_TICKET_UNREAD_MESSAGES",
						payload: Tks,
					});
				}

			}

		});

		socket.on("contact", (data) => {

			if (data.action === "update") {
				dispatch({
					type: "UPDATE_TICKET_CONTACT",
					payload: data.contact,
				});
			}
		});

		return () => {
			socket.disconnect();
		};
	}, [status, showAll, user, selectedQueueIds, selectedUserIds, isGroup]);

	useEffect(() => {

		if(status === "open" || status === "pending"){
			setFilteredTickets(ticketsList.filter((t) => t.isGroup === isGroup))
			if (typeof updateCount === "function") {
				updateCount(ticketsList.filter((t) => t.isGroup === isGroup && t.unreadMessages > 0)?.length || 0);
			}
			
		}else{
			setFilteredTickets(ticketsList)
			if (typeof updateCount === "function") {
				updateCount(ticketsList.length);
			}
		}

		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [ticketsList,selectedUserIds]);

	const loadMore = () => {
		setPageNumber((prevState) => prevState + 1);
	};

	const handleScroll = (e) => {
		if (!hasMore || loading) return;

		const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;

		if (scrollHeight - (scrollTop + 100) < clientHeight) {
			loadMore();
		}
	};

	return (
		<div className={classes.ticketsListWrapper}>
			{/* Mostra informação de retry se estiver tentando novamente */}
			{isRetrying && <RetryState />}
			
			<Paper
				square
				name="closed"
				elevation={0}
				className={classes.ticketsList}
				onScroll={handleScroll}
			>
				<List style={{ paddingTop: 0 }}>
					{status === "open" && (
						<ListSubheader style={{ paddingTop: 0,marginTop:-6, marginBottom: 6 }} className={classes.ticketsListHeader}>
							<div style={{ paddingTop: 0,marginTop:-6, marginBottom: -6 }}>
								{i18n.t("ticketsList.assignedHeader")}
								<>&nbsp;&nbsp;&nbsp;&nbsp;</>
								<Badge overlap="rectangular" id="div-open-tickets" badgeContent={filteredTicketsList.length ? filteredTicketsList.length : "0"} color="success" >
								</Badge>
							</div>
						</ListSubheader>
					)}
					{status === "pending" && (
						<ListSubheader style={{ paddingTop: 0,marginTop:-6, marginBottom: 6 }} className={classes.ticketsListHeader}>
							<div style={{ paddingTop: 0,marginTop:-6, marginBottom: -6 }}>
								
								{i18n.t("ticketsList.pendingHeader")}
								<>&nbsp;&nbsp;&nbsp;&nbsp;</>
								<Badge overlap="rectangular" className={classes.ticketsListHeaderBadge} badgeContent={filteredTicketsList.length ? filteredTicketsList.length >= 49 ? `${filteredTicketsList.length}+` : ` ${filteredTicketsList.length} ` : "0"} color="warning" >
								</Badge>

							</div>
						</ListSubheader>
					)}
					
					{/* Mostra estado de erro se houver erro e não estiver carregando */}
					{error && !loading && !isRetrying ? (
						<ErrorState />
					) : filteredTicketsList.length === 0 && !loading ? (
						<div className={classes.noTicketsDiv}>
							<span className={classes.noTicketsTitle}>
								{i18n.t("ticketsList.noTicketsTitle")}
							</span>
							<p className={classes.noTicketsText}>
								{i18n.t("ticketsList.noTicketsMessage")}
							</p>
						</div>
					) : (
						<>
							{filteredTicketsList?.map(ticket => (
								<TicketListItem ticket={ticket} key={ticket.id} />
							))}
						</>
					)}
				</List>
				{loading && <TicketsListSkeleton />}
			</Paper>
		</div>
	);
};

export default TicketsList;
