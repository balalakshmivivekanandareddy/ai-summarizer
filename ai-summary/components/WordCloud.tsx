
import React, { useEffect, useRef, useState } from 'react';

// Make D3 and d3-cloud available from the window object loaded via CDN
declare const d3: any;

interface WordCloudProps {
  text: string;
  onWordClick: (word: string | null) => void;
}

interface TooltipState {
    visible: boolean;
    content: string;
    x: number;
    y: number;
}

const STOP_WORDS = new Set(['i','me','my','myself','we','our','ours','ourselves','you','your','yours','yourself','yourselves','he','him','his','himself','she','her','herself','it','its','itself','they','them','their','theirs','themselves','what','which','who','whom','this','that','these','those','am','is','are','was','were','be','been','being','have','has','had','having','do','does','did','doing','a','an','the','and','but','if','or','because','as','until','while','of','at','by','for','with','about','against','between','into','through','during','before','after','above','below','to','from','up','down','in','out','on','off','over','under','again','further','then','once','here','there','when','where','why','how','all','any','both','each','few','more','most','other','some','such','no','nor','not','only','own','same','so','than','too','very','s','t','can','will','just','don','should','now']);

const WordCloud: React.FC<WordCloudProps> = ({ text, onWordClick }) => {
  const ref = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [words, setWords] = useState<{ text: string; size: number }[]>([]);
  const [tooltip, setTooltip] = useState<TooltipState>({ visible: false, content: '', x: 0, y: 0 });

  useEffect(() => {
    if (!text) return;
    
    // Process text to get word frequencies
    const wordCounts: { [key: string]: number } = {};
    const processedWords = text
      .toLowerCase()
      .match(/\b(\w+)\b/g) || [];

    processedWords.forEach((word: string) => {
      if (word.length > 2 && !STOP_WORDS.has(word)) {
        wordCounts[word] = (wordCounts[word] || 0) + 1;
      }
    });

    const sortedWords = Object.entries(wordCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 100)
      .map(([text, count]) => ({ text, size: count }));

    setWords(sortedWords);
  }, [text]);

  useEffect(() => {
    if (words.length === 0 || !ref.current) return;

    const width = ref.current.parentElement?.clientWidth || 500;
    const height = 300;

    const maxCount = Math.max(...words.map(w => w.size), 0);
    const fontSize = d3.scaleSqrt().domain([0, maxCount]).range([12, 60]);
    const colors = d3.scaleOrdinal(d3.schemeCategory10);

    const layout = d3.layout.cloud()
      .size([width, height])
      .words(words.map(d => ({ text: d.text, size: fontSize(d.size), count: d.size })))
      .padding(5)
      .rotate(() => (~~(Math.random() * 2) * 90))
      .font("Poppins")
      .fontSize((d: any) => d.size)
      .on("end", draw);

    layout.start();

    function draw(words: any[]) {
      const svg = d3.select(ref.current);
      svg.selectAll("*").remove(); // Clear previous cloud
      svg.attr("width", width)
         .attr("height", height);

      svg.append("g")
        .attr("transform", `translate(${width / 2},${height / 2})`)
        .selectAll("text")
        .data(words)
        .enter().append("text")
        .style("font-size", (d: any) => `${d.size}px`)
        .style("font-family", "Poppins")
        .style("fill", (_: any, i: number) => colors(i))
        .attr("text-anchor", "middle")
        .attr("transform", (d: any) => `translate(${[d.x, d.y]})rotate(${d.rotate})`)
        .style("cursor", "pointer")
        .text((d: any) => d.text)
        .on("click", (_: any, d: any) => {
            onWordClick(d.text);
        })
        .on("mouseover", (event: MouseEvent, d: any) => {
            setTooltip({
                visible: true,
                content: `Frequency: ${d.count}`,
                x: event.pageX,
                y: event.pageY
            });
        })
        .on("mouseout", () => {
            setTooltip({ visible: false, content: '', x: 0, y: 0 });
        });
    }
  }, [words, onWordClick]);

  return (
    <div ref={containerRef} className="relative w-full h-[300px] border border-light-secondary dark:border-dark-secondary rounded-lg flex items-center justify-center bg-light-bg-secondary dark:bg-dark-bg-secondary"
        onClick={() => onWordClick(null)} // Click background to deselect
    >
      <svg ref={ref}></svg>
      {tooltip.visible && (
        <div
          className="absolute z-10 px-2 py-1 text-xs text-white bg-gray-900 rounded-md"
          style={{ top: `${tooltip.y - (containerRef.current?.getBoundingClientRect().top || 0) - 28}px`, left: `${tooltip.x - (containerRef.current?.getBoundingClientRect().left || 0)}px`, transform: 'translateX(-50%)' }}
        >
          {tooltip.content}
        </div>
      )}
    </div>
  );
};

export default WordCloud;