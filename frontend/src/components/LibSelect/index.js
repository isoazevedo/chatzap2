import React, { useEffect, useState } from "react";
import { makeStyles } from "@material-ui/core/styles";
import InputLabel from "@material-ui/core/InputLabel";
import MenuItem from "@material-ui/core/MenuItem";
import FormControl from "@material-ui/core/FormControl";
import Select from "@material-ui/core/Select";
import toastError from "../../errors/toastError";


const useStyles = makeStyles(theme => ({
	chips: {
		display: "flex",
		flexWrap: "wrap",
	},
	chip: {
		margin: 2,
	},
}));



const LibSelect = ({ selectedLib, onChange }) => {
	const classes = useStyles();
	const [libs, setLibs] = useState([]);

	useEffect(() => {
		(async () => {
			try {
				const  data  = [{ value: 'baileys', label: 'Baileys' },{ value: 'whatsapp-web.js' , label: 'Whatsapp-web.js' }];
				console.log(data);
				setLibs(data);
			} catch (err) {
				toastError(err);
			}
		})();
	}, []);

	const handleChange = e => {
		onChange(e.target.value);
	};

	return (
		
			<FormControl fullWidth margin="dense" variant="outlined"
			className="simple-select"
			>
				<InputLabel>Tipo de Conexão</InputLabel>
				<Select
					label="Tipo de Conexão"
					//defaultValue={{ value: 'baileys', label: 'Baileys' }}
					labelWidth={30}
					value={selectedLib}
					onChange={handleChange}
			
				>
					{libs?.map(lib => (
						<MenuItem key={lib.value} value={lib.value}>
							{lib.label}
						</MenuItem>
					))}
				</Select>
			</FormControl>

	);
};

export default LibSelect;
