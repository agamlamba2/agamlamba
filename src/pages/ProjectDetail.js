import React, { useEffect } from "react";
import { useParams, Navigate, Link } from "react-router-dom";
import styled from "styled-components";

import Header from "../components/Home/Header";
import Footer from "../components/Home/Footer";
import ProjectGate from "../components/ProjectGate";
import { ArrowBadge } from "../components/Home/shared";
import colors from "../assets/styles/variables/colors";
import { projects, getProject } from "../data/projects";

/* Case study page frame: 48px side margins, 80px under the header and
   80px above the footer (the footer's own top margin), always on #111. */
const PAGE_X = 48;
const PAGE_X_MOBILE = 20;
const PAGE_Y = 80;

const Page = styled.main`
  background: ${colors.bg};
  padding: ${PAGE_Y}px ${PAGE_X}px 0;

  @media (max-width: 768px) {
    padding: ${PAGE_Y}px ${PAGE_X_MOBILE}px 0;
  }
`;

const Article = styled.article``;

/* Image-only layout: images run the full width between the page margins. */
const StackArticle = styled.article`
  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
  }
`;

const Inner = styled.div`
  max-width: 1100px;
  margin: 0 auto;
`;

const Back = styled(Link)`
  display: inline-block;
  font-size: 0.9rem;
  font-weight: 600;
  color: ${colors.gray};
  margin-bottom: 48px;
  transition: color 0.3s ease;

  &:hover {
    color: ${colors.white};
  }
`;

const Title = styled.h1`
  font-size: clamp(2.5rem, 7vw, 5.5rem);
  font-weight: 800;
  letter-spacing: -3px;
  line-height: 1.02;
  color: ${colors.white};
`;

const Subtitle = styled.p`
  margin-top: 20px;
  font-size: 1.25rem;
  color: ${colors.grayLight};
  max-width: 640px;
  line-height: 1.5;
`;

const MetaRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 48px;
  margin-top: 48px;
  padding-top: 32px;
  border-top: 1px solid #2a2a2a;
`;

const MetaItem = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const MetaLabel = styled.span`
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 1.5px;
  text-transform: uppercase;
  color: ${colors.grayDark};
`;

const MetaValue = styled.span`
  font-size: 1rem;
  font-weight: 600;
  color: ${colors.white};
`;

const Hero = styled.div`
  margin-top: 64px;
  width: 100%;
  aspect-ratio: 16 / 9;
  border-radius: 24px;
  overflow: hidden;
  background-image: url(${({ $src }) => $src});
  background-size: cover;
  background-position: center;

  @media (max-width: 768px) {
    border-radius: 14px;
    aspect-ratio: 4 / 3;
  }
`;

const Body = styled.div`
  max-width: 760px;
  margin: 96px auto 0;
  display: flex;
  flex-direction: column;
  gap: 64px;

  @media (max-width: 768px) {
    margin-top: 64px;
    gap: 48px;
  }
`;

const Overview = styled.p`
  font-size: clamp(1.25rem, 2.4vw, 1.75rem);
  line-height: 1.5;
  font-weight: 500;
  color: ${colors.white};
`;

const BlockHeading = styled.h2`
  font-size: 1.6rem;
  font-weight: 700;
  color: ${colors.white};
  margin-bottom: 16px;
  letter-spacing: -0.5px;
`;

const BlockText = styled.p`
  font-size: 1.05rem;
  line-height: 1.7;
  color: ${colors.grayLight};
`;

const FullImage = styled.img`
  width: 100%;
  border-radius: 24px;
  display: block;
`;

const Duo = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;

  @media (max-width: 600px) {
    grid-template-columns: 1fr;
  }
`;

const Caption = styled.p`
  margin-top: 12px;
  font-size: 0.85rem;
  color: ${colors.gray};
  text-align: center;
`;

const FullBleed = styled.div`
  max-width: none;
  width: 100%;
`;

/* Images, videos and embeds butted edge to edge inside one rounded container,
   so the page reads as one continuous canvas. */
const Stack = styled.div`
  border-radius: 24px;
  overflow: hidden;
  isolation: isolate; /* keeps the rounded clip on videos/iframes in Safari */

  img,
  video {
    display: block;
    width: 100%;
    height: auto;
  }
`;

const Embed = styled.div`
  position: relative;
  width: 100%;
  aspect-ratio: ${({ $ratio }) => $ratio};

  iframe {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    border: 0;
    display: block;
  }
`;

/* A stack item is an image path, or { video: src } / { embed: url, ratio: "16 / 9" }. */
function StackItem({ item, eager }) {
  if (item && typeof item === "object" && item.video) {
    return (
      <video
        src={item.video}
        poster={item.poster}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
      />
    );
  }
  if (item && typeof item === "object" && item.embed) {
    return (
      <Embed $ratio={item.ratio || "16 / 9"}>
        <iframe
          src={item.embed}
          title={item.title || "Embedded content"}
          loading="lazy"
          allow="autoplay; fullscreen; picture-in-picture; clipboard-write"
          allowFullScreen
        />
      </Embed>
    );
  }
  return (
    <img
      src={item}
      alt=""
      loading={eager ? "eager" : "lazy"}
      decoding="async"
    />
  );
}

/* "Check out another case study": previous + next project cards. */
const More = styled.section`
  margin-top: ${PAGE_Y}px;
`;

const MoreHeading = styled.h2`
  font-size: clamp(28px, 3vw, 40px);
  font-weight: 600;
  letter-spacing: -0.02em;
  line-height: 1.2;
  color: ${colors.white};
  margin: 0 0 40px;

  @media (max-width: 809px) {
    margin-bottom: 28px;
  }
`;

const MoreGrid = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 48px 24px;

  @media (max-width: 809px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

const Card = styled(Link)`
  display: block;
  color: inherit;
  text-decoration: none;
`;

const CardMedia = styled.div`
  position: relative;
  aspect-ratio: 4 / 3;
  border-radius: 24px;
  overflow: hidden;
  isolation: isolate;
  background: ${colors.bgCard};

  img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 0.9s cubic-bezier(0.22, 1, 0.36, 1);
  }

  ${Card}:hover & img {
    transform: scale(1.04);
  }

  @media (prefers-reduced-motion: reduce) {
    img {
      transition: none;
    }
    ${Card}:hover & img {
      transform: none;
    }
  }
`;

const CardLabel = styled.span`
  display: block;
  margin-top: 24px;
  font-size: 14px;
  font-weight: 500;
  color: ${colors.gray};
`;

const CardTitle = styled.h3`
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 6px 0 0;
  font-size: clamp(24px, 2.4vw, 32px);
  font-weight: 600;
  letter-spacing: -0.02em;
  color: ${colors.white};

  span {
    display: inline-block;
    transition: transform 0.4s cubic-bezier(0.22, 1, 0.36, 1);
  }
  ${Card}:hover & span {
    transform: translateX(6px);
  }
`;

const CardDesc = styled.p`
  margin: 10px 0 0;
  font-size: 18px;
  line-height: 1.5;
  color: ${colors.grayLight};
`;

function MoreCaseStudies({ prev, next }) {
  const items = [
    { p: prev, label: "Previous case study" },
    { p: next, label: "Next case study" },
  ];
  return (
    <More aria-labelledby="more-heading">
      <MoreHeading id="more-heading">Check out another case study</MoreHeading>
      <MoreGrid>
        {items.map(({ p, label }) => (
          <Card key={label} to={`/${p.slug}`} className="has-badge">
            <CardMedia>
              <img src={p.cover} alt="" loading="lazy" decoding="async" />
              <ArrowBadge />
            </CardMedia>
            <CardLabel>{label}</CardLabel>
            <CardTitle>
              {p.title} <span aria-hidden="true">→</span>
            </CardTitle>
            {p.desc && <CardDesc>{p.desc}</CardDesc>}
          </Card>
        ))}
      </MoreGrid>
    </More>
  );
}

function Section({ block }) {
  if (block.type === "text") {
    return (
      <div>
        {block.heading && <BlockHeading>{block.heading}</BlockHeading>}
        <BlockText>{block.body}</BlockText>
      </div>
    );
  }
  if (block.type === "image") {
    const img = (
      <figure>
        <FullImage src={block.src} alt={block.caption || ""} />
        {block.caption && <Caption>{block.caption}</Caption>}
      </figure>
    );
    return block.fullBleed ? <FullBleed>{img}</FullBleed> : img;
  }
  if (block.type === "stack") {
    return (
      <Stack>
        {block.src.map((s, i) => (
          <StackItem key={i} item={s} eager={i === 0} />
        ))}
      </Stack>
    );
  }
  if (block.type === "duo") {
    return (
      <Duo>
        {block.src.map((s, i) => (
          <FullImage key={i} src={s} alt="" />
        ))}
      </Duo>
    );
  }
  return null;
}

export default function ProjectDetail() {
  const { slug } = useParams();
  const project = getProject(slug);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  if (!project) return <Navigate to="/" replace />;

  const index = projects.findIndex((p) => p.slug === slug);
  const next = projects[(index + 1) % projects.length];
  const prev = projects[(index - 1 + projects.length) % projects.length];

  return (
    <>
      <Header />
      <Page>
        <ProjectGate>
          {project.layout === "stack" ? (
            <StackArticle aria-label={project.title}>
              <h1 className="sr-only">{project.title}</h1>
              {project.sections.map((block, i) => (
                <Section key={i} block={block} />
              ))}
              <MoreCaseStudies prev={prev} next={next} />
            </StackArticle>
          ) : (
            <Article>
              <Inner>
                <Back to="/#projects">← Back to work</Back>
                <Title>{project.title}</Title>
                {project.overview && <Subtitle>{project.desc}</Subtitle>}
                <MetaRow>
                  {project.meta.map((m) => (
                    <MetaItem key={m.label}>
                      <MetaLabel>{m.label}</MetaLabel>
                      <MetaValue>{m.value}</MetaValue>
                    </MetaItem>
                  ))}
                </MetaRow>
                <Hero $src={project.cover} />
              </Inner>

              <Body>
                {project.overview && <Overview>{project.overview}</Overview>}
                {project.sections.map((block, i) => (
                  <Section key={i} block={block} />
                ))}
              </Body>

              <MoreCaseStudies prev={prev} next={next} />
            </Article>
          )}
        </ProjectGate>
      </Page>
      <Footer gap={PAGE_Y} />
    </>
  );
}
