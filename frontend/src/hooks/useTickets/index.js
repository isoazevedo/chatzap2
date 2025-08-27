import { useState, useEffect } from "react";
import api from "../../services/api";

const useTickets = ({
        searchParam,
        pageNumber,
        tags,
        tab,
        status,
        date,
        updatedAt,
        showAll,
        queueIds,
        withUnreadMessages,
        searchContactId,
        searchUserId,
        queueId,
        searchInitialDate,
        searchFinalDate,
        selectedUserIds
}) => {
        const [loading, setLoading] = useState(true);
        const [hasMore, setHasMore] = useState(false);
        const [tickets, setTickets] = useState([]);
        const [count, setCount] = useState(0);

        useEffect(() => {
                setLoading(true);
                const delayDebounceFn = setTimeout(() => {
                        const fetchTickets = async () => {
                                try {
                                        const { data } = await api.get("/tickets", {
                                                params: {
                                                        searchParam,
                                                        tags,
                                                        tab,
                                                        pageNumber,
                                                        status,
                                                        date,
                                                        updatedAt,
                                                        showAll,
                                                        queueIds,
                                                        withUnreadMessages,
                                                        searchContactId,
                                                        searchUserId,
                                                        queueId,
                                                        searchInitialDate,
                                                        searchFinalDate,
                                                        selectedUserIds
                                                },
                                        });

                                        setTickets(data.tickets);
                                        setHasMore(data.hasMore);
                                        setCount(data.count);
                                        setLoading(false);
                                } catch (err) {
                                        setLoading(false);
                                        console.error("Erro na requisição de tickets:", err);
                                        
                                        // Retry simples após 2 segundos em caso de erro
                                        setTimeout(async () => {
                                                try {
                                                        const { data } = await api.get("/tickets", {
                                                                params: {
                                                                        searchParam,
                                                                        tags,
                                                                        tab,
                                                                        pageNumber,
                                                                        status,
                                                                        date,
                                                                        updatedAt,
                                                                        showAll,
                                                                        queueIds,
                                                                        withUnreadMessages,
                                                                        searchContactId,
                                                                        searchUserId,
                                                                        queueId,
                                                                        searchInitialDate,
                                                                        searchFinalDate,
                                                                        selectedUserIds
                                                                },
                                                        });
                
                                                        setTickets(data.tickets);
                                                        setHasMore(data.hasMore);
                                                        setCount(data.count);
                                                        setLoading(false); 
                                                } catch (retryError) {
                                                        console.error("Falha na segunda tentativa de requisição de tickets:", retryError);
                                                        setTickets([]);
                                                        setHasMore(false);
                                                        setCount(0);
                                                }
                                        }, 2000);
                                }
                        };
                        fetchTickets();
                }, 500);
                return () => clearTimeout(delayDebounceFn);
        }, [
                searchParam,
                pageNumber,
                status,
                tags,
                tab,
                date,
                updatedAt,
                showAll,
                queueIds,
                withUnreadMessages,
                searchContactId,
                searchUserId,
                queueId,
                searchInitialDate,
                searchFinalDate,
                selectedUserIds
        ]);

        return { tickets, loading, hasMore, count };
};

export default useTickets;