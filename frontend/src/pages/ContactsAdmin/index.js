import React, { useState, useEffect, useReducer, useContext } from "react";
import openSocket from "socket.io-client";
import { makeStyles } from "@material-ui/core/styles";
import Table from "@material-ui/core/Table";
import TableBody from "@material-ui/core/TableBody";
import TableCell from "@material-ui/core/TableCell";
import TableHead from "@material-ui/core/TableHead";
import TableRow from "@material-ui/core/TableRow";
import Paper from "@material-ui/core/Paper";
import Avatar from "@material-ui/core/Avatar";
import Modal from "@material-ui/core/Modal";
import Button from "@material-ui/core/Button";
import IconButton from "@material-ui/core/IconButton";
import DeleteOutlineIcon from "@material-ui/icons/DeleteOutline";
import ReactJson from 'react-json-view';
import api from "../../services/api";
import TableRowSkeleton from "../../components/TableRowSkeleton";
import { i18n } from "../../translate/i18n";
import MainContainer from "../../components/MainContainer";
import toastError from "../../errors/toastError";
import { AuthContext } from "../../context/Auth/AuthContext";
import SearchContacts from "./searchContacts";
import DateDisplay from "../../components/DateDisplay";
import CodeIcon from '@material-ui/icons/Code';
import { Link } from 'react-router-dom';
import Menu from "@material-ui/core/Menu";
import MenuItem from "@material-ui/core/MenuItem";
import ConfirmationModal from "../../components/ConfirmationModal/";
import DeleteFilteredModal from "./DeleteFilteredModal";
import { toast } from "react-toastify";

const reducer = (state, action) => {
    if (action.type === "LOAD_CONTACTS") {
        const contacts = action.payload;
        const newContacts = [];

        contacts.forEach((contact) => {
            const contactIndex = state.findIndex((c) => c.id === contact.id);
            if (contactIndex !== -1) {
                state[contactIndex] = contact;
            } else {
                newContacts.push(contact);
            }
        });

        return [...state, ...newContacts];
    }

    if (action.type === "UPDATE_CONTACTS") {
        const contact = action.payload;
        const contactIndex = state.findIndex((c) => c.id === contact.id);

        if (contactIndex !== -1) {
            state[contactIndex] = contact;
            return [...state];
        } else {
            return [contact, ...state];
        }
    }

    if (action.type === "DELETE_CONTACT") {
        const contactId = action.payload;

        const contactIndex = state.findIndex((c) => c.id === contactId);
        if (contactIndex !== -1) {
            state.splice(contactIndex, 1);
        }
        return [...state];
    }

    if (action.type === "RESET") {
        return [];
    }
};

const useStyles = makeStyles((theme) => ({
    mainPaper: {
        flex: 1,
        padding: theme.spacing(1),
        overflowY: "scroll",
        ...theme.scrollbarStyles,
    },
    modal: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
    },
    paper: {
        backgroundColor: theme.palette.background.paper,
        boxShadow: theme.shadows[5],
        padding: theme.spacing(2, 4, 3),
        maxHeight: '80vh',
        overflowY: 'auto',
        overflowX: 'auto',
    },
    mainContainer: {
        height: "93%",
        width: "93%",
    }
}));

const ContactsAdmin = () => {
    const classes = useStyles();
    const { user } = useContext(AuthContext);
    const [loading, setLoading] = useState(false);
    const [pageNumber, setPageNumber] = useState(1);

    const [contacts, dispatch] = useReducer(reducer, []);
    const [hasMore, setHasMore] = useState(false);
    const [params, setParams] = useState({});
    const [open, setOpen] = useState(false);
    const [openTickets, setOpenTickets] = useState(false);
    const [selectedContact, setSelectedContact] = useState(null);
    const [pauseSocket, setPauseSocket] = useState(false);
    const [anchorEl, setAnchorEl] = useState(null);
    const [currentContact, setCurrentContact] = useState(null);
    const [tickets, setTickets] = useState([]);
    const [deletingContact, setDeletingContact] = useState(null);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [deleteFilteredOpen, setDeleteFilteredOpen] = useState(false);
    const [contactCount, setContactCount] = useState(0);

    useEffect(() => {
        console.log("pauseSocket >>", pauseSocket);
    }, [pauseSocket]);

    useEffect(() => {
        setLoading(true);
        console.log("params", params);
        const delayDebounceFn = setTimeout(() => {
            const fetchContacts = async () => {
                if (Object.keys(params).length > 0) {
                    dispatch({ type: "RESET" });
                    setPageNumber(1);
                }
                try {
                    const { data } = await api.get("/contacts-admin", {
                        params: { ...params, pageNumber }
                    });
                    dispatch({ type: "LOAD_CONTACTS", payload: data.contacts });
                    setHasMore(data.hasMore);
                    setContactCount(data.contacts.length);
                    setLoading(false);
                } catch (err) {
                    toastError(err);
                }
            };
            fetchContacts();
        }, 500);
        return () => clearTimeout(delayDebounceFn);
    }, [params, pageNumber]);

    useEffect(() => {
        const socket = openSocket(process.env.REACT_APP_BACKEND_URL);

        socket.on("connect", () => {
            socket.emit("joinNotification")
        });
        socket.on("contact", (data) => {
            console.log("pauseSocket >>", pauseSocket);
            if (!pauseSocket) {
                if (data.action === "update" || data.action === "create") {
                    dispatch({ type: "UPDATE_CONTACTS", payload: data.contact });
                }

                if (data.action === "delete") {
                    dispatch({ type: "DELETE_CONTACT", payload: +data.contactId });
                }
            }
        });

        return () => {
            socket.disconnect();
        };
    }, [pauseSocket]);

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

    const handleTicketsOpen = (contact) => {
        setTickets(contact.tickets);
        setOpenTickets(true);
    };
    
    const handleCloseTickets = () => {
        setTickets([]);
        setOpenTickets(false);
    };

    const handleOpen = (contact) => {
        setSelectedContact(contact);
        setOpen(true);
    };

    const handleClose = () => {
        setOpen(false);
        setSelectedContact(null);
    };

    const handleMenuClick = (event, contact) => {
        setAnchorEl(event.currentTarget);
        setCurrentContact(contact);
    };

    const handleMenuClose = () => {
        setAnchorEl(null);
        setCurrentContact(null);
    };

    const handleDeleteContact = async (contactId) => {
        try {
            await api.delete(`/contacts/${contactId}`);
            toast.success(i18n.t("contacts.toasts.deleted"));
        } catch (err) {
            toastError(err);
        }
        setDeletingContact(null);
        setConfirmOpen(false);
    };

    const handleDeleteFiltered = async () => {
        try {
            const { data } = await api.delete("/contacts-admin/filtered", {
                data: params
            });
            toast.success(`${data.deletedCount} contatos deletados com sucesso`);
            setDeleteFilteredOpen(false);
            // Recarregar a lista
            dispatch({ type: "RESET" });
            setPageNumber(1);
        } catch (err) {
            toastError(err);
        }
    };

    return (
        <>
            {user.id === 1 ? (
                <MainContainer>
                    <ConfirmationModal
                        title={
                            deletingContact
                                ? `${i18n.t("contacts.confirmationModal.deleteTitle")} ${
                                    deletingContact.name
                                }?`
                                : ""
                        }
                        open={confirmOpen}
                        onClose={setConfirmOpen}
                        onConfirm={(e) => handleDeleteContact(deletingContact?.id)}
                    >
                        {deletingContact
                            ? `${i18n.t("contacts.confirmationModal.deleteMessage")}`
                            : ""}
                    </ConfirmationModal>
                    <SearchContacts 
                        handleSearchResults={(results) => setParams(results)} 
                        handlePauseSocket={() => setPauseSocket(!pauseSocket)} 
                        pauseSocket={pauseSocket}
                        onDeleteFiltered={() => setDeleteFilteredOpen(true)}
                        contactCount={contactCount}
                        currentFilters={params}
                    />
                    <Paper
                        className={classes.mainPaper}
                        variant="outlined"
                        onScroll={handleScroll}
                    >
                        <Table size="small">
                            <TableHead>
                                <TableRow>
                                    <TableCell padding="checkbox" />
                                    <TableCell>{i18n.t("Contato")}</TableCell>
                                    <TableCell align="center">
                                        {i18n.t("Email")}
                                    </TableCell>
                                    <TableCell align="center">
                                        {i18n.t("Número")}
                                    </TableCell>
                                    <TableCell align="center">
                                        {i18n.t("Tickets")}
                                    </TableCell>
                                    <TableCell align="center">
                                        {i18n.t("Fila")}
                                    </TableCell>
                                    <TableCell align="center">
                                        {i18n.t("Data de Criação")}
                                    </TableCell>
                                    <TableCell align="center">
                                        {i18n.t("Última Atualização")}
                                    </TableCell>
                                    <TableCell align="center">
                                        {i18n.t("Ações")}
                                    </TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                <>
                                    {contacts?.map((contact) => (
                                        <TableRow key={contact.id}>
                                            <TableCell style={{ paddingRight: 0 }}>
                                                <Avatar src={contact.profilePicUrl} />
                                            </TableCell>
                                            <TableCell>
                                                {contact.name}
                                                <br />
                                                <small>ID: {contact.id}</small>
                                            </TableCell>
                                            <TableCell align="center">
                                                {contact.email || "N/A"}
                                            </TableCell>
                                            <TableCell align="center">
                                                {contact.number}
                                            </TableCell>
                                            <TableCell align="center">
                                                <Button 
                                                    disabled={!contact?.tickets?.length} 
                                                    onClick={() => handleTicketsOpen(contact)}
                                                >
                                                    {contact?.tickets?.length || 0}
                                                </Button>
                                            </TableCell>
                                            <TableCell align="center">
                                                {contact.queue?.name || "N/A"}
                                            </TableCell>
                                            <TableCell align="center">
                                                <DateDisplay date={contact.createdAt} />
                                            </TableCell>
                                            <TableCell align="center">
                                                <DateDisplay date={contact.updatedAt} />
                                            </TableCell>
                                            <TableCell align="center">
                                                <Button 
                                                    variant="contained" 
                                                    size="small" 
                                                    color="primary" 
                                                    onClick={() => handleOpen(contact)}
                                                    style={{ marginRight: 8 }}
                                                >
                                                    <CodeIcon />
                                                </Button>
                                                <IconButton
                                                    size="small"
                                                    onClick={(e) => {
                                                        setConfirmOpen(true);
                                                        setDeletingContact(contact);
                                                    }}
                                                >
                                                    <DeleteOutlineIcon />
                                                </IconButton>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                    {loading && <TableRowSkeleton avatar columns={3} />}
                                </>
                            </TableBody>
                        </Table>
                    </Paper>
                    <Modal
                        open={open}
                        onClose={handleClose}
                        className={classes.modal}
                    >
                        <div className={classes.paper}>
                            <h2>Detalhes do Contato</h2>
                            {selectedContact && (
                                <ReactJson src={selectedContact} theme="monokai" />
                            )}
                            <Button variant="contained" color="secondary" onClick={handleClose}>
                                Fechar
                            </Button>
                        </div>
                    </Modal>
                    <Modal
                        open={openTickets}
                        onClose={handleCloseTickets}
                        className={classes.modal}
                    >
                        <div className={classes.paper}>
                            <h2>Tickets do Contato</h2>
                            {tickets?.map((ticket, index) => (    
                                <div key={index}>
                                    <h4>Ticket ID: {ticket.id}</h4>
                                    <ReactJson src={ticket} theme="monokai" />
                                </div>
                            ))}
                            <Button variant="contained" color="secondary" onClick={handleCloseTickets}>
                                Fechar
                            </Button>
                        </div>
                    </Modal>
                    <DeleteFilteredModal
                        open={deleteFilteredOpen}
                        onClose={() => setDeleteFilteredOpen(false)}
                        onConfirm={handleDeleteFiltered}
                        contactCount={contactCount}
                        currentFilters={params}
                    />
                </MainContainer>
            ) : (
                <h3>Você não tem permissão para acessar esta página</h3>
            )}
        </>
    );
};

export default ContactsAdmin; 