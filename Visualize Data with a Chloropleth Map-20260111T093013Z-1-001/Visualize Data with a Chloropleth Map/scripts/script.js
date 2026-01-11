
const formatEducation = (data) => {
    const formattedData = data.map(item=>{
        return {
            "fips" : item.fips,
            "state" : item.state,
            "county" : item.area_name,
            "educated" : item.bachelorsOrHigher
        };
    });

    return formattedData;
};


const formatCounties = (data) => {
    const formattedData = topojson.feature(data,data.objects.counties);

    return formattedData;
};

const formatStates = (data) => {
    const formattedData = topojson.feature(data,data.objects.states);

    return formattedData;
};



const fetchData = async () => {

    const educationURL = "https://cdn.freecodecamp.org/testable-projects-fcc/data/choropleth_map/for_user_education.json";
    const countiesURL = "https://cdn.freecodecamp.org/testable-projects-fcc/data/choropleth_map/counties.json";


    try {

        const educationRes = await fetch(educationURL);
        const countiesRes = await fetch(countiesURL);

        if (!educationRes.ok || !countiesRes.ok){
            console.log("Error found");
            return;
        }

        const educationData = await educationRes.json();
        const countiesData = await countiesRes.json();

        const formattedEducation = formatEducation(educationData);
        const formattedCounties = formatCounties(countiesData);
        const formattedStates = formatStates(countiesData);

       
        drawChart(formattedEducation,formattedCounties,formattedStates);

    }

    catch(error){
        console.log(`Error found : ${error}`);
        return;
    }


};


const drawChart = (education,counties,states) =>{

    const totalHeight = 1500;
    const totalWidth = 1500;

    let svg = d3.select("#container")
                .append("svg")
                .attr("height",totalHeight)
                .attr("width",totalWidth)
                .attr("id","svg");


    let titleContainer = svg.append("g")
                            .attr("id","title-container")
                            .attr("transform",`translate(${totalWidth/2},100)`);

    const title = titleContainer.append("g")
                              .attr("id","title")
                              .append("text")
                              .attr("text-anchor","middle")
                              .text("United States Educational Attainment")
                              .attr("font-size",48)
                              .attr("font-weight","bold");

    const description = titleContainer.append("g")
                                 .attr("id","description")
                                 .attr("transform",`translate(0,60)`)
                                 .append("text")
                                 .attr("text-anchor","middle")
                                 .text("Percentage of adults age 25 and older with a bachelor's degree or higher (2010-2014)")
                                 .attr("font-size",20);

    const bins = [0,10,20,30,40,50,60,70];

    const colours = bins.map(bin=>d3.interpolateGreens((bin/10)/bins.length));

    console.log(colours);

    const colourScale = d3.scaleThreshold()
                          .domain(bins)
                          .range(colours);

    // const colourScale = d3.scaleSequential()
    //                       .domain(d3.extent(education,d=>d.educated)) 
    //                       .interpolator(d3.interpolateGreens);

    const path = d3.geoPath();

    let mapping = {};
    education.forEach(item=>{
        mapping[item.fips] = {
            "state" : item.state,
            "county" : item.county,
            "educated" : item.educated
        };
    });

    console.log(mapping);

    counties.features.forEach(county=>{
        county.properties.state = mapping[county.id].state;
        county.properties.county = mapping[county.id].county;
        county.properties.educated = mapping[county.id].educated;;
    });

    console.log(counties);

    const countyChlorpleth = svg.append("g")
                              .attr("id","chloropleth")
                              .attr("transform",`translate(300,300)`)
                              .selectAll(".county")
                              .data(counties.features)
                              .enter()
                              .append("path")
                              .attr("class","county")
                              .attr("d",path)
                              .attr("data-fips",d=>d.id)
                              .attr("data-education",d=>d.properties.educated)
                              .attr("fill", d => colourScale(d.properties.educated))
                              .attr("stroke","grey")
                              .attr("stroke-width",0.2);

    const stateChart =  svg.append("g")
                           .attr("id", "states")
                           .attr("transform", `translate(300,300)`)
                           .selectAll("path")
                           .data(states.features)
                           .enter()
                           .append("path")
                           .attr("d", path)
                           .attr("fill","none")
                           .attr("stroke", "black")
                           .attr("stroke-width",0.4); 

    const legendWidth = 400;
    const legendHeight = 20;

    const cellWidth = legendWidth/colours.length

    let legend = svg.append("g")
                             .attr("id","legend")
                             .attr("transform",`translate(${totalWidth/2},250)`);

    legend.selectAll(".legend-cell")
          .data(colours)
          .enter()
          .append("rect")
          .attr("class","legend-cell")
          .attr("x",(d,i)=>i*cellWidth)
          .attr("width",cellWidth)
          .attr("height",legendHeight)
          .attr("fill",d=>d)
          .attr("stroke","black");

    legend.selectAll(".legend-text")
          .data(bins)
          .enter()
          .append("text")
          .attr("class","legend-text")
          .attr("x",(d,i)=>i*cellWidth+cellWidth/2)
          .attr("y",legendHeight+15)
          .attr("text-anchor","middle")
          .text(d=>`${d} %`);

    // const minEdu = d3.min(education,d=>d.educated);
    // const maxEdu = d3.max(education,d=>d.educated);

    // let linearGradient = svg.append("defs")
    //                          .append("linearGradient")
    //                          .attr("id","linear-gradient")
    //                          .attr("x1","0%")
    //                          .attr("x2","100%")
    //                          .attr("y1","0%")
    //                          .attr("y2","0%");

    // linearGradient.append("stop")
    //               .attr("offset","0%")
    //               .attr("stop-color",colourScale(minEdu));
    // linearGradient.append("stop")
    //               .attr("offset","100%")
    //               .attr("stop-color",colourScale(maxEdu));

    // const legendScale = d3.scaleLinear()
    //                       .domain([minEdu,maxEdu])
    //                       .range([0,legendWidth]);
    
    // const legendAxis = d3.axisBottom(legendScale)
    //                      .ticks(6)
    //                      .tickFormat(d=>Math.round(d)+"%")

    // const drawLegend = legend.append("rect")
    //                           .attr("width",legendWidth)
    //                           .attr("height",legendHeight)
    //                           .attr("fill","url(#linear-gradient)");

    // const drawLegendAxis = legend.append("g")
    //                               .attr("id","legend-axis")
    //                               .attr("transform",`translate(0,${legendHeight})`)
    //                               .call(legendAxis);


    const tooltipWidth = 230;
    const tooltipHeight = 20;
    
    let tooltip = svg.append("g")
                     .attr("id","tooltip");

    tooltip.append("rect")
           .attr("width",tooltipWidth)
           .attr("height",tooltipHeight)
           .attr("fill","#F9EA9A")
           .attr("stroke","black")
           .attr("stroke-width",1);

    tooltip.append("text")
           .attr("id","tooltip-text")
           .attr("x",tooltipWidth/2)
           .attr("y",tooltipHeight/2)
           .attr("text-anchor","middle")
           .attr("dominant-baseline", "middle")
           .attr("fill","dark-gray")
           .attr("font-size",12);

    
    countyChlorpleth.on("mouseover",(event,d)=>{

        tooltip.attr("data-fips",d.id)
               .attr("data-education",d.properties.educated)
               .attr("opacity",0.9)
               .select("text")
               .text(`${d.properties.county}, ${d.properties.state}: ${d.properties.educated}`);
               

        const [[x0, y0], [x1, y1]] = path.bounds(d);
        const tooltipX = x1 + 305;
        const tooltipY = y0 + 250;

        tooltip.attr("transform", `translate(${tooltipX}, ${tooltipY})`);
        });

    countyChlorpleth.on("mouseout",()=>{
        tooltip.attr("opacity",0);
    });



};


fetchData();




