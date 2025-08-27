import React from "react";
import { Avatar, CardHeader, Tooltip, Typography } from "@material-ui/core";
import { parseISO, format, isSameDay, isYesterday, isValid } from "date-fns";
import { i18n } from "../../translate/i18n";
import { TruncateString } from "../../helpers/truncateString";

const TicketInfo = ({ contact, ticket, onClick }) => {
	// Função para formatar data com segurança
	const formatSafeDate = (dateValue) => {
		if (!dateValue) return "Data não disponível";
		
		try {
			const date = parseISO(dateValue);
			
			if (!isValid(date)) {
				console.warn('Data inválida recebida:', dateValue);
				return "Data inválida";
			}
			
			if (isSameDay(date, new Date())) {
				return format(date, "HH:mm");
			} else if (isYesterday(date, new Date())) {
				return `Ontem ${format(date, "HH:mm")}`;
			} else {
				return format(date, "dd/MM/yyyy HH:mm");
			}
		} catch (error) {
			console.error('Erro ao formatar data:', error, 'Valor recebido:', dateValue);
			return "Erro na data";
		}
	};

	return (
		<>
			<CardHeader
				onClick={onClick}
				style={{ cursor: "pointer", maxWidth: 230 }}
				titleTypographyProps={{ noWrap: true }}
				subheaderTypographyProps={{ noWrap: true }}
				avatar={<Avatar src={contact.profilePicUrl} alt="contact_image" />}
				title={
					<p style={{ margin: 0 }}>
						<TruncateString body={contact?.name} length={25} />
					</p>
				}
				subheader={
					<>
						<p style={{ margin: 0 }}>
							{
								ticket.user &&
								`${i18n.t("messagesList.header.assignedTo")} ${ticket.user.name}`
							}
						</p>
						<p style={{ margin: 0 }}>
							iniciado: {formatSafeDate(ticket.createdAt)}
						</p>
					</>
				}
			/>
		</>
	);
};

export default TicketInfo;
