import { useEffect, useRef, useState } from "react";
import "./App.css";
import { MoodvieApi } from "./api";
import {
  Flex,
  Input,
  Spin,
  Image,
  Typography,
  ConfigProvider,
  Button,
} from "antd";
import { LoadingOutlined } from "@ant-design/icons";
import imgUrl from "./assets/camera.png";
import { sampleData } from "./sampleData";
import { isMobile } from "react-device-detect";

export type UserTextInput = {
  textInput: string;
};

const { Search } = Input;
const { Title } = Typography;

function App() {
  const [value, setValue] = useState("");
  const [loading, setLoading] = useState(false);
  const [movieSuggestions, setMovieSuggestions] = useState<any[]>([]);
  const scrollingButtonsHorizontal = useRef<any>(null);
  const scrollingButtonsVertical = useRef<any>(null);

  useEffect(() => {
    if (!isMobile) {
      const buttons: any[] = Array.from(
        scrollingButtonsHorizontal.current?.children
      );
      buttons.forEach((button) => {
        scrollingButtonsHorizontal.current.appendChild(button);
      });

      const buttonWidth = buttons[0]?.offsetWidth; // Include margin
      const totalWidth = buttonWidth * sampleData.length;
      scrollingButtonsHorizontal.current.style.width = `${totalWidth}px`;
    }
  });

  useEffect(() => {
    if (isMobile) {
      const buttons: any[] = Array.from(
        scrollingButtonsVertical.current?.children
      );
      buttons.forEach((button) => {
        scrollingButtonsVertical.current.appendChild(button);
      });
    }
  });

  const onClickSuggestMovies = async (searchText: string) => {
    setLoading(true);
    if (!searchText.trim()) {
      setLoading(false);
      return;
    }
    const userTextInput: UserTextInput = {
      textInput: searchText,
    };
    try {
      const movies = await MoodvieApi.suggestMovies(userTextInput);
      if (movies) {
        const filteredMovies = movies.filter(
          (movie: any) =>
            movie.Response !== "False" &&
            movie.Poster !== "N/A" &&
            movie.Rated !== "N/A" &&
            movie.Runtime !== "N/A"
        );
        setMovieSuggestions(filteredMovies);
        setLoading(false);
      }
    } catch (e) {
      setLoading(false);
      alert("Could not suggest movies, please try again")!;
    }
  };

  function onClickScrollingButton(mood: string) {
    setValue(mood);
    onClickSuggestMovies(mood);
  }

  function formatRuntime(runtime: string) {
    const runtimeInMinutes = parseInt(runtime);
    if (runtimeInMinutes > 60) {
      const hours = Math.floor(runtimeInMinutes / 60);
      const minutes = runtimeInMinutes % 60;
      return `${hours}h ${minutes}m`;
    }
    return `${runtimeInMinutes}m`;
  }

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: "#550000",
        },
        components: {
          Button: {
            borderRadiusLG: 20,
            borderRadius: 20,
          },
          Input: {
            borderRadius: 20,
            borderRadiusLG: 20,
            borderRadiusSM: 20,
          },
        },
      }}
    >
      <Flex
        vertical
        justify="center"
        align="center"
        style={{ overflow: "hidden" }}
      >
        <Flex vertical justify="center" align="center">
          <Flex align="center" gap={8}>
            <Image
              src={imgUrl}
              style={{
                height: "60px",
                width: "60px",
                userSelect: "none",
                pointerEvents: "none",
              }}
              preview={false}
            />
            <Title level={1} style={{ color: "white", fontFamily: "PPMori" }}>
              Moodvie
            </Title>
          </Flex>
        </Flex>
        <Flex style={{ marginBottom: "12px" }}>
          What are you in the mood for?
        </Flex>
        <Search
          placeholder="Man goes on revenge mission after his dog is killed or Idris Elba Movies"
          // enterButton="Suggest Movies"
          size="large"
          loading={loading}
          onSearch={onClickSuggestMovies}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          allowClear
        />
        <Flex style={{ marginTop: "12px" }}>Try one of these</Flex>
        {!isMobile && (
          <Flex
            gap={4}
            className="scrollingButtonsHorizontal"
            ref={scrollingButtonsHorizontal}
            style={{ marginTop: "16px" }}
          >
            {sampleData.map((mood, id) => (
              <Button onClick={() => onClickScrollingButton(mood)} key={id}>
                {mood}
              </Button>
            ))}
          </Flex>
        )}
        {isMobile && (
          <div
            style={{
              marginTop: "12px",
              height: "60px", // ► adjust to how many buttons tall you want the “window” to be
              overflow: "hidden",
            }}
          >
            <Flex
              gap={4}
              vertical // ► ensures flex-direction: column
              className="scrollingButtonsVertical"
              ref={scrollingButtonsVertical}
            >
              {sampleData.map((mood, id) => (
                <Button
                  key={id}
                  onClick={() => onClickScrollingButton(mood)}
                  style={{ padding: "2px" }}
                >
                  {mood}
                </Button>
              ))}
            </Flex>
          </div>
        )}
        <Flex
          vertical
          justify="center"
          align="center"
          style={{ marginTop: "16px" }}
        >
          {loading && (
            <>
              <Spin
                indicator={<LoadingOutlined spin />}
                style={{ color: "white" }}
              />
              <Flex>Getting Recommendations...</Flex>
            </>
          )}
          {!loading && movieSuggestions && movieSuggestions.length > 0 && (
            <Flex vertical gap={8}>
              {movieSuggestions.map((movie, id) => (
                <Flex
                  style={{
                    backgroundColor: "white",
                    padding: "16px",
                    color: "black",
                    borderRadius: "20px",
                  }}
                  key={id}
                >
                  <Flex vertical gap={8}>
                    <Flex gap={8}>
                      <Image
                        src={movie.Poster}
                        alt="Movie poster"
                        style={{
                          height: "220px",
                          width: "145px",
                          // userSelect: "none",
                          // pointerEvents: "none",
                          borderRadius: "20px",
                        }}
                        preview={false}
                      />
                      <Flex vertical justify="center">
                        <Flex>
                          <a
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ textDecoration: "none", color: "black" }}
                            href={`https://www.imdb.com/title/${movie.imdbID}`}
                          >
                            <strong style={{ fontSize: "1.5rem" }}>
                              {`${movie.Title}`}
                            </strong>
                          </a>
                        </Flex>
                        <Flex>
                          <strong>{`${movie.Year}`}</strong>
                        </Flex>
                        <Flex>
                          <strong>
                            {`${movie.Rated} • ${formatRuntime(movie.Runtime)}`}
                          </strong>
                        </Flex>
                      </Flex>
                    </Flex>
                    <Flex>{movie.Plot}</Flex>
                    <Flex>
                      {`Directed by ${movie.Director}. Starring ${movie.Actors}`}
                    </Flex>
                  </Flex>
                </Flex>
              ))}
            </Flex>
          )}
        </Flex>
      </Flex>
    </ConfigProvider>
  );
}

export default App;
