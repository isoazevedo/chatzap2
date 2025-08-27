import { Chip, Paper, TextField } from "@material-ui/core";
import Autocomplete from "@material-ui/lab/Autocomplete";
import React, { useEffect, useState } from "react";
import { isArray, isString } from "lodash";
import api from "../../services/api";
import { toast } from "react-toastify";

export function TagsContainer({ ticket }) {
    const [tags, setTags] = useState([]);
    const [selecteds, setSelecteds] = useState([]);
    useEffect(() => {
        if (ticket) {
            async function fetchData() {
                //loadTags()
                if (Array.isArray(ticket.tags)) {
                    setSelecteds(ticket.tags);

                }
            }
            fetchData();
        }

    }, [ticket]);

    const createTag = async (data) => {
        try {
            const { data: responseData } = await api.post(`/tags`, data);
            return responseData;
        } catch (err) {
            toast.warning("Falha ao criar a tag")
        }
    }

    const loadTags = async () => {
        if (tags?.length !== 0) return
        try {
            const { data } = await api.get(`/tags/list`);
            setTags(data);
        } catch (err) {
            console.error(err)
            toast.warning("Falha para obter Lista de Tags na sincronização das TAGS");
        }
    }

    const syncTags = async (data) => {
        try {
            const { data: responseData } = await api.post(`/tags/sync`, data);
            return responseData;
        } catch (err) {
            console.error(err)
            toast.warning("Falha na sincronização das TAGS");
        }
    }

    const onChange = async (value, reason) => {
        let optionsChanged = []
        if (reason === 'create-option') {
            if (isArray(value)) {
                for (let item of value) {
                    if (isString(item)) {
                        const newTag = await createTag({ name: item })
                        optionsChanged.push(newTag);
                    } else {
                        optionsChanged.push(item);
                    }
                }
            }
            await loadTags();
        } else {
            optionsChanged = value;
        }
        setSelecteds(optionsChanged);
        await syncTags({ ticketId: ticket.id, tags: optionsChanged });
    }

    return (
        <Paper style={{ padding: 12 }}>
            <Autocomplete
                onFocus={loadTags}
                multiple
                size="small"
                options={tags}
                value={selecteds}
                freeSolo
                onChange={(e, v, r) => onChange(v, r)}
                getOptionLabel={(option) => option.name}
                renderTags={(value, getTagProps) =>
                    value?.map((option, index) => (
                        <Chip
                            variant="outlined"
                            style={{ backgroundColor: option.color || "#FFFFFF", textShadow: '1px 1px 1px #000', color: "#FFFFFF" }}
                            label={option.name}
                            {...getTagProps({ index })}
                            size="small"
                        />
                    ))
                }
                renderInput={(params) => (
                    <TextField {...params} variant="outlined" placeholder="Tags" />
                )}
                PaperComponent={({ children }) => (
                    <Paper style={{ width: 400, marginLeft: 12 }}>
                        {children}
                    </Paper>
                )}
            />
        </Paper>
    )
}