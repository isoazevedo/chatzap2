

export const MediaPreview = ({url,width,height}) => {
	const fileExtension = url.substr(-3)
	const image= ["PNG","JPG","PGE","PEG"]
	const video=["AVI","FLV","MKV","MOV","MP4","WEBM" ,"WMV", "M4V" ]
	const audio=["MP3", "OGG"]
    const fileNameLength = url.split("/").length
    const filename = url.split("/")[fileNameLength-1] 
	if(image.includes(fileExtension.toUpperCase())){
		return(`<img src=${url} alt=""  width=${width} height=${height} />`
			
		)		
	}else 
	if(fileExtension.toUpperCase() === "PDF"){
		return(`<img src="../logoPDF.png" alt="" width={60} />`	
		)
	}else if(video.includes(fileExtension.toUpperCase())){
		return(`<span>Contem um arquivo anexado: ${filename}</span>`
		)
	}
	else if(audio.includes(fileExtension.toUpperCase())){
		return(`<span>Contem um arquivo anexado: ${filename}</span>`
			
		)
	
	}else{
		return(`<h4>Não foi possível carregar o preview</h4> `)
		
	}
};