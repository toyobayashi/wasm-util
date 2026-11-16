#define _POSIX_C_SOURCE 200809L

#include <assert.h>
#include <errno.h>
#include <fcntl.h>
#include <string.h>
#include <sys/stat.h>
#include <time.h>
#include <unistd.h>

int main(void) {
  const char *path = "issue11.dir/a.txt";
  const char content[] = "hello world";
  char buffer[4] = { 0 };
  struct stat st;
  struct timespec times[2];

  int fd = open(path, O_CREAT | O_TRUNC | O_WRONLY, 0644);
  assert(fd != -1);
  assert(write(fd, content, sizeof(content) - 1) == sizeof(content) - 1);
  assert(close(fd) == 0);

  fd = open(path, O_RDWR);
  assert(fd != -1);

  assert(lseek(fd, -3, SEEK_END) == 8);
  assert(read(fd, buffer, 3) == 3);
  assert(strcmp(buffer, "rld") == 0);

  errno = 0;
  assert(lseek(fd, -100, SEEK_SET) == (off_t)-1);
  assert(errno == EINVAL);
  assert(lseek(fd, 0, SEEK_CUR) == 11);

  times[0].tv_sec = 1000000000;
  times[0].tv_nsec = 0;
  times[1].tv_sec = 1000000000;
  times[1].tv_nsec = 0;
  assert(utimensat(AT_FDCWD, path, times, 0) == 0);
  assert(stat(path, &st) == 0);
  assert(st.st_atime == 1000000000);
  assert(st.st_mtime == 1000000000);

  times[0].tv_sec = 1000000001;
  times[1].tv_sec = 1000000001;
  assert(futimens(fd, times) == 0);
  assert(fstat(fd, &st) == 0);
  assert(st.st_atime == 1000000001);
  assert(st.st_mtime == 1000000001);

  assert(close(fd) == 0);
  return 0;
}
