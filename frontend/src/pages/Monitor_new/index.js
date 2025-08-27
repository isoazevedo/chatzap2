import React, { useState, useEffect } from "react";
import { makeStyles } from "@material-ui/core/styles";
import Dialog from "@material-ui/core/Dialog";
import { useLocalStorage } from "../../hooks/useLocalStorage";
import { Checkbox, FormControl, IconButton, MenuItem, Menu, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Link } from "@material-ui/core";
import Brightness7Icon from '@material-ui/icons/Brightness7';
import ZoomOutIcon from '@material-ui/icons/ZoomOut';
import ZoomInIcon from '@material-ui/icons/ZoomIn';
import MoreVertIcon from '@material-ui/icons/MoreVert';
import MainHeader from "../../components/MainHeader";
import Title from "../../components/Title";
import MainHeaderButtonsWrapper from "../../components/MainHeaderButtonsWrapper";
import { Tooltip } from "@mui/material";
import api from "../../services/api";
import openSocket from "socket.io-client";
import TablePagination from '@mui/material/TablePagination';
import { minutes } from "../../helpers/commonConsts";
import { useQuery, useQueryClient } from 'react-query'
import _ from 'lodash'


const moment = require('moment/moment');

const useStyles = makeStyles(theme => ({
    root: {
        alignItems: "center",
        display: "flex",
        flexWrap: "wrap",
    },
    dialog: {
        /* overflowY: "scroll",
        ...theme.scrollbarStyles, */
    },
    table: {
        minWidth: 650,
        padding: 0

    },
    tableTitles: {
        fontSize: 26
    },
    tableTitle: {

        fontWeight: "bold"
    },
    tableBorder: {

        padding: 0,
        border: "1px solid gray"
    }

}));


const convertForHours = (milliseconds) => {
    if (isNaN(milliseconds)) {
        return "00:00:00";
    } else {
        const dur = moment.duration(milliseconds, 'milliseconds');
        const horas = moment.utc(dur.asMilliseconds()).format(" HH:mm:ss");
        const days = dur.days();
        const result = ((days === 1 ? days + " dia " : "") || (days > 1 ? days + " dias " : "")) + horas
        return result;
    }



}





const Monitor = () => {
    const classes = useStyles();
    const [theme, setTheme] = useLocalStorage("monitorThemeOption", "dark");
    const primaryBackgroundColor = theme === "dark" ? "#111111" : "#e5ddd5"
    const primaryColor = theme === "dark" ? "#2F73E0" : "black"
    const { data: tickets, isFetching } = useQuery('tickets', async () => {
        const { data } = await api.get("/monitor/", {
        });
        return data
    },
        { refetchOnWindowFocus: false })


    const queryClient = useQueryClient()

    async function handleUpdateTicketState(ticket) {
        const previous = queryClient.getQueryData('tickets')
        let previousData = []
        if (previous) {
            previousData = previous.filter(t => {
                return new Date(t.updatedAt).getDate() === new Date().getDate()
            });

        }
        if (previousData) {
            console.log("94")

            const ticketsEncontrados = previousData.filter(t => {
                return t.id === ticket.id
            });
            console.log(ticketsEncontrados)
            if (ticketsEncontrados?.length > 0) {
                console.log("98")
                previousData = previousData?.map(t => {


                    if (t.id === ticket.id) { // se ja existe o ticket na lista atualiza
                        return ticket
                    } else {
                        return t
                    }
                })


                queryClient.setQueriesData('tickets', previousData)

            } else { // se não existe o ticket na lista adiciona
                console.log("114")
                previousData.unshift(ticket)
                queryClient.setQueriesData('tickets', previousData)

            }
        }

    }

    useEffect(() => {
        const socket = openSocket(process.env.REACT_APP_BACKEND_URL);
        socket.on("connect", () => socket.emit("joinNotification"));

        socket.on("ticket", data => {
            console.log(data)
            if (data.action === "update") {
                handleUpdateTicketState(data.ticket)
            }

        });


        return () => {
            socket.disconnect();
        };
    }, []);

    return (
        <>
            <div className={classes.root}>


                <Dialog
                    className={classes.dialog}

                    open={true}
                    PaperProps={{
                        style: { backgroundColor: primaryBackgroundColor, color: primaryColor, width: "100%", padding: 0 }
                    }}

                    fullScreen
                    scroll="paper"
                >
                    {isFetching ? <h3> Carregando ...</h3> :


                        <Table>
                            <TableRow>
                                <TableCell>Id</TableCell>
                                <TableCell>uuid</TableCell>
                                <TableCell>Status</TableCell>
                                <TableCell>Updated</TableCell>


                            </TableRow>
                            {tickets?.map((row) => (
                                <TableRow key={row?.id}>
                                    <TableCell>{row?.id}</TableCell>
                                    <TableCell><Link href={`http://localhost:3005/tickets/${row?.uuid}`}>{`${row?.uuid}`}</Link></TableCell>
                                    <TableCell>{row?.status}</TableCell>
                                    <TableCell>{row?.updatedAt}</TableCell>
                                </TableRow>


                            ))}

                        </Table>

                    }


                </Dialog>
            </div>
        </>
    )





};

export default Monitor;